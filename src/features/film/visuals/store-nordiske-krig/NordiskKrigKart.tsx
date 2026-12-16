import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { animate, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import type { GeoFeature } from '../../../../components/atlas/useAtlasWorld';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';

/**
 * Kart over Norden under Den store nordiske krig.
 * «norden»: Sverige og landene rundt Østersjøen, og naboene som angriper i 1700.
 * «felttog»: hvorfor Karl XII angrep Norge i 1716, og Kristiania.
 * «1718»: de to hærene, mot Fredriksten og mot Trondheim.
 * «fjellet»: Armfeldts vei hjem over fjellet midt på vinteren.
 * Landene er dagens grenser, tegnet omtrentlig. Områder uten skarpe grenser er uskarpe skyer.
 */

const B = 1600;
const H = 900;
type LngLat = [number, number];
type Modus = 'norden' | 'felttog' | '1718' | 'fjellet';

const BLA = '#2563eb';
const ROD = '#dc2626';
const GRONN = '#16a34a';
const ORANSJE = '#ea580c';
const LILLA = '#7c3aed';
const HAV = '#cfe3f1';

const ID = {
    sverige: '752',
    norge: '578',
    danmark: '208',
    russland: '643',
    polen: '616',
};

const KOBENHAVN: LngLat = [12.57, 55.68];
const KRISTIANIA: LngLat = [10.75, 59.91];
const HALDEN: LngLat = [11.39, 59.12];
const TRONDHEIM: LngLat = [10.4, 63.43];
const BERLIN: LngLat = [13.4, 52.52];
const HANNOVER: LngLat = [9.73, 52.37];

/** Hele flaten for de nære modusene (det fine kartet). */
const FIN: Utsnitt = [
    [-1, 54.5],
    [27, 66.5],
];
const GROV_RAMME: Utsnitt = [
    [-4, 46],
    [50, 69],
];

const VID: Utsnitt = [
    [3.5, 54.8],
    [22.5, 65.2],
];
const OSLOFJORD: Utsnitt = [
    [7.2, 58.2],
    [15.2, 61.3],
];
const NORD: Utsnitt = [
    [3.8, 57.4],
    [19.2, 65.6],
];
const TRONDELAG: Utsnitt = [
    [7.6, 62.0],
    [15.6, 64.6],
];

function utsnittFor(modus: Modus, beat: number): Utsnitt {
    if (modus === 'norden') return GROV_RAMME;
    if (modus === 'felttog') return beat >= 3 ? OSLOFJORD : VID;
    if (modus === '1718') return NORD;
    return TRONDELAG;
}

const OVERSKRIFT: Record<Modus, string[]> = {
    norden: [
        'Rundt 1700: Sverige er sterkest i Norden',
        'Svenske land rundt Østersjøen',
        '1700: tre naboer angriper samtidig',
        'Den store nordiske krig, 1700-1721',
        'Preussen og Hannover blir med',
    ],
    felttog: [
        'Etter Poltava: Sverige i trøbbel',
        'København: ikke mulig over land',
        'Norge: en lang grense',
        '1716: felttog inn i Norge',
        'Kristiania tatt, men ikke holdt',
    ],
    '1718': [
        '1718: rundt 40 000 mann',
        'Én hær mot Fredriksten',
        'Én hær mot Trøndelag',
        'August til midten av november',
        'Trondheim: Armfeldt gir opp',
    ],
    fjellet: ['Kongen er død', 'Hjem: korteste vei, over fjellet', 'Midt på vinteren'],
};

interface Vindu {
    x: number;
    y: number;
    w: number;
}

const LandBunn = memo(function LandBunn({
    geographies,
    sti,
    farger,
    strek,
}: {
    geographies: GeoFeature[];
    sti: GeoPath;
    farger: Record<string, string>;
    strek: number;
}) {
    return (
        <g>
            {geographies.map((g, i) => (
                <path
                    key={`${g.id}-${i}`}
                    d={sti(g as never) ?? ''}
                    fill={farger[String(g.id)] ?? '#ece6d6'}
                    stroke="#8a7f6a"
                    strokeWidth={strek}
                />
            ))}
        </g>
    );
});

function Tekst({
    x,
    y,
    children,
    farge = '#1f2937',
    str = 40,
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    farge?: string;
    str?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={str / 5}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

function Inn({ children, forsinkelse = 0 }: { children: ReactNode; forsinkelse?: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7, delay: forsinkelse }}>
            {children}
        </motion.g>
    );
}

function Kort({ x, y, linjer, kant, str = 36 }: { x: number; y: number; linjer: string[]; kant: string; str?: number }) {
    const lengst = Math.max(...linjer.map((l) => l.length));
    const b = lengst * str * 0.6 + 50;
    const h = linjer.length * str * 1.25 + 34;
    return (
        <g>
            <rect x={x} y={y} width={b} height={h} rx={16} fill="#ffffff" stroke={kant} strokeWidth={4} />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x + b / 2}
                    y={y + 22 + str * (i + 1) * 1.2 - str * 0.15}
                    textAnchor="middle"
                    fontSize={str}
                    fontWeight={i === 0 ? 900 : 700}
                    fill={i === 0 ? kant : '#334155'}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

function Kryss({ x, y, r = 24 }: { x: number; y: number; r?: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <line x1={-r} y1={-r} x2={r} y2={r} stroke={ROD} strokeWidth={10} strokeLinecap="round" />
            <line x1={r} y1={-r} x2={-r} y2={r} stroke={ROD} strokeWidth={10} strokeLinecap="round" />
        </g>
    );
}

function Punkt({ x, y, farge = '#0f172a', r = 11 }: { x: number; y: number; farge?: string; r?: number }) {
    return <circle cx={x} cy={y} r={r} fill={farge} stroke="#ffffff" strokeWidth={4} />;
}

function Pil({ d, farge, id, playing, varighet = 1.8 }: { d: string; farge: string; id: string; playing: boolean; varighet?: number }) {
    return (
        <>
            <defs>
                <marker id={id} viewBox="0 0 10 10" refX={5} refY={5} markerWidth={3.2} markerHeight={3.2} orient="auto">
                    <path d="M 0 0 L 10 5 L 0 10 Z" fill={farge} />
                </marker>
            </defs>
            <motion.path
                d={d}
                fill="none"
                stroke={farge}
                strokeWidth={10}
                strokeLinecap="round"
                markerEnd={`url(#${id})`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: playing ? varighet : 0, ease: 'easeInOut' }}
            />
        </>
    );
}

export function NordiskKrigKart({ beat, playing, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'norden';
    const grov = modus === 'norden';
    const { geographies } = useFilmVerden(grov ? undefined : FIN);

    const proj = useMemo(() => {
        const [[v, s], [o, n]] = grov ? GROV_RAMME : FIN;
        return geoMercator().fitExtent(
            [
                [0, 0],
                [B, H],
            ],
            {
                type: 'MultiPoint',
                coordinates: [
                    [v, s],
                    [o, n],
                    [v, n],
                    [o, s],
                ],
            } as never
        );
    }, [grov]);
    const sti = useMemo(() => geoPath(proj), [proj]);
    const p = (ll: LngLat) => proj(ll) as [number, number];

    const vinduFor = (u: Utsnitt): Vindu => {
        const a = p(u[0]);
        const b = p(u[1]);
        const w = Math.max(Math.abs(b[0] - a[0]), (Math.abs(b[1] - a[1]) * B) / H);
        return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, w };
    };
    const utsnittNaa = utsnittFor(modus, beat);
    const mål = vinduFor(utsnittNaa);
    const [vindu, setVindu] = useState<Vindu>(mål);
    const naa = useRef(vindu);
    useEffect(() => {
        const fra = naa.current;
        if (fra.x === mål.x && fra.y === mål.y && fra.w === mål.w) return;
        const c = animate(0, 1, {
            duration: playing ? 2.2 : 0.01,
            ease: 'easeInOut',
            onUpdate: (k) => {
                const w = Math.exp(Math.log(fra.w) + (Math.log(mål.w) - Math.log(fra.w)) * k);
                const ny = { x: fra.x + (mål.x - fra.x) * k, y: fra.y + (mål.y - fra.y) * k, w };
                naa.current = ny;
                setVindu(ny);
            },
        });
        return () => c.stop();
    }, [mål.x, mål.y, mål.w, playing]);

    const kk = B / vindu.w;
    const kartTransform = `translate(${B / 2} ${H / 2}) scale(${kk}) translate(${-vindu.x} ${-vindu.y})`;
    const s = (ll: LngLat): [number, number] => {
        const [x, y] = p(ll);
        return [B / 2 + (x - vindu.x) * kk, H / 2 + (y - vindu.y) * kk];
    };
    const linje = (pts: LngLat[]) => `M ${pts.map((ll) => s(ll).join(' ')).join(' L ')}`;
    /** Ellipse i kartets egne mål (følger zoomen). */
    const blob = (ll: LngLat, rx: number, ry: number) => {
        const [x, y] = p(ll);
        return { cx: x, cy: y, rx, ry };
    };

    const liste = OVERSKRIFT[modus];
    const overskrift = liste[Math.min(beat, liste.length - 1)];

    // Farger på landene.
    const farger: Record<string, string> = { [ID.sverige]: '#fcd679' };
    if (modus === 'norden' && beat >= 2) {
        farger[ID.danmark] = '#fca5a5';
        farger[ID.norge] = '#fca5a5';
        farger[ID.russland] = '#86efac';
        farger[ID.polen] = '#fdba74';
    }
    if (modus !== 'norden') {
        farger[ID.norge] = '#fde2c4';
        farger[ID.danmark] = '#fde2c4';
    }

    const sverige = useMemo(() => geographies.find((g) => String(g.id) === ID.sverige), [geographies]);
    const norge = useMemo(() => geographies.find((g) => String(g.id) === ID.norge), [geographies]);
    const sverigeSti = sverige ? (sti(sverige as never) ?? '') : '';
    const norgeSti = norge ? (sti(norge as never) ?? '') : '';

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: HAV }}>
            <svg viewBox={`0 0 ${B} ${H}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
                <defs>
                    <filter id="nk-uskarp" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation={grov ? 9 : 14} />
                    </filter>
                    <clipPath id="nk-norge">
                        <path d={norgeSti} />
                    </clipPath>
                </defs>
                <g transform={kartTransform}>
                    <LandBunn geographies={geographies} sti={sti} farger={farger} strek={1.4 / kk} />
                    {/* Svenske land rundt Østersjøen, som uskarpe skyer */}
                    {modus === 'norden' && beat >= 1 && (
                        <motion.g initial={{ opacity: 0 }} animate={{ opacity: beat === 1 ? 0.75 : 0.45 }}>
                            <ellipse {...blob([26, 63], 52, 80)} fill="#d97706" filter="url(#nk-uskarp)" />
                            <ellipse {...blob([25.2, 58.4], 40, 34)} fill="#d97706" filter="url(#nk-uskarp)" />
                            <ellipse {...blob([29.8, 59.9], 22, 16)} fill="#d97706" filter="url(#nk-uskarp)" />
                            <ellipse {...blob([13.6, 54.0], 22, 12)} fill="#d97706" filter="url(#nk-uskarp)" />
                        </motion.g>
                    )}
                    {/* Fjellet mellom Trøndelag og Sverige */}
                    {modus === 'fjellet' && (
                        <ellipse {...blob([12.2, 63.0], 34, 56)} fill="#ffffff" opacity={0.85} filter="url(#nk-uskarp)" />
                    )}
                    {/* Den lange grensa: Sveriges omriss, klippet etter Norge */}
                    {modus === 'felttog' && beat === 2 && (
                        <motion.path
                            d={sverigeSti}
                            fill="none"
                            stroke="#f59e0b"
                            strokeWidth={16 / kk}
                            clipPath="url(#nk-norge)"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        />
                    )}
                </g>

                {modus === 'fjellet' && beat === 2 && <Sno />}

                {/* NORDEN */}
                {modus === 'norden' && (
                    <>
                        <Tekst x={s([15.6, 62.6])[0]} y={s([15.6, 62.6])[1]} farge="#1e3a8a" str={44}>
                            SVERIGE
                        </Tekst>
                        {beat === 1 && (
                            <Inn>
                                <Kort
                                    x={s([30.5, 66.5])[0]}
                                    y={s([30.5, 66.5])[1]}
                                    linjer={['Svenske land', 'rundt Østersjøen', '(omtrentlig)']}
                                    kant="#b45309"
                                />
                            </Inn>
                        )}
                        {beat >= 2 && (
                            <>
                                <Inn>
                                    <Tekst x={s([8.4, 61.2])[0]} y={s([8.4, 61.2])[1]} farge="#991b1b" str={38}>
                                        Danmark-Norge
                                    </Tekst>
                                    <Tekst x={s([38, 56.5])[0]} y={s([38, 56.5])[1]} farge="#166534" str={40}>
                                        Russland
                                    </Tekst>
                                    <Tekst x={s([21, 50.6])[0]} y={s([21, 50.6])[1]} farge="#9a3412" str={38}>
                                        Polen-Sachsen
                                    </Tekst>
                                </Inn>
                                {beat === 2 && (
                                    <>
                                        <Pil id="nk-p1" d={linje([[10.6, 56.4], [12.9, 56.4]])} farge={ROD} playing={playing} />
                                        <Pil id="nk-p2" d={linje([[34, 58.2], [29.6, 59.6]])} farge={GRONN} playing={playing} />
                                        <Pil id="nk-p3" d={linje([[22.5, 53.6], [24.5, 56.6]])} farge={ORANSJE} playing={playing} />
                                    </>
                                )}
                            </>
                        )}
                        {beat === 3 && (
                            <Inn>
                                <Kort x={s([-2.5, 66.8])[0]} y={s([-2.5, 66.8])[1]} linjer={['21 år', 'fra 1700 til 1721']} kant="#0f172a" str={44} />
                            </Inn>
                        )}
                        {beat >= 4 && (
                            <Inn>
                                <Punkt x={s(BERLIN)[0]} y={s(BERLIN)[1]} farge={LILLA} />
                                <Tekst x={s(BERLIN)[0]} y={s(BERLIN)[1] - 26} farge={LILLA} str={38}>
                                    Preussen
                                </Tekst>
                                <Punkt x={s(HANNOVER)[0]} y={s(HANNOVER)[1]} farge={LILLA} />
                                <Tekst x={s(HANNOVER)[0] - 22} y={s(HANNOVER)[1] + 12} farge={LILLA} str={38} anker="end">
                                    Hannover
                                </Tekst>
                            </Inn>
                        )}
                    </>
                )}

                {/* FELTTOG */}
                {modus === 'felttog' && (
                    <>
                        {beat <= 2 && (
                            <>
                                <Tekst x={s([15.6, 60.6])[0]} y={s([15.6, 60.6])[1]} farge="#1e3a8a" str={44}>
                                    SVERIGE
                                </Tekst>
                                <Tekst x={s([8.4, 61.4])[0]} y={s([8.4, 61.4])[1]} farge="#7c2d12" str={44}>
                                    NORGE
                                </Tekst>
                            </>
                        )}
                        {beat === 0 && (
                            <Inn>
                                <Kort x={s([18.4, 62.6])[0]} y={s([18.4, 62.6])[1]} linjer={['Hæren slått', 'ved Poltava, i øst']} kant="#1e3a8a" />
                            </Inn>
                        )}
                        {beat === 1 && (
                            <Inn>
                                <Punkt x={s(KOBENHAVN)[0]} y={s(KOBENHAVN)[1]} />
                                <Tekst x={s(KOBENHAVN)[0] - 24} y={s(KOBENHAVN)[1] + 12} anker="end" str={40}>
                                    København
                                </Tekst>
                                <Kryss x={s([13.3, 56.6])[0]} y={s([13.3, 56.6])[1]} />
                                <Kort x={s([14.6, 57.4])[0]} y={s([14.6, 57.4])[1]} linjer={['Ingen vei over land', 'til København']} kant={ROD} />
                            </Inn>
                        )}
                        {beat === 2 && (
                            <Inn forsinkelse={0.5}>
                                <Kort x={s([15.0, 63.6])[0]} y={s([15.0, 63.6])[1]} linjer={['Lang grense', 'gjennom skog og fjell']} kant="#b45309" />
                            </Inn>
                        )}
                        {beat >= 3 && (
                            <>
                                <Pil id="nk-f1" d={linje([[13.4, 59.75], [11.9, 59.8], [11.05, 59.9]])} farge={BLA} playing={playing} varighet={2.4} />
                                <Punkt x={s(KRISTIANIA)[0]} y={s(KRISTIANIA)[1]} />
                                <Tekst x={s(KRISTIANIA)[0] - 22} y={s(KRISTIANIA)[1] - 22} anker="end" str={40}>
                                    Kristiania (Oslo)
                                </Tekst>
                            </>
                        )}
                        {beat === 3 && (
                            <Inn forsinkelse={0.6}>
                                <Kort x={s([12.4, 60.55])[0]} y={s([12.4, 60.55])[1]} linjer={['1716: felttog', 'en hær marsjerer inn', 'i et annet land']} kant={BLA} />
                            </Inn>
                        )}
                        {beat === 4 && (
                            <Inn>
                                <g transform={`translate(${s([10.6, 59.72])[0]} ${s([10.6, 59.72])[1]})`}>
                                    <path d="M 0 -26 L 8 -8 L 26 -8 L 12 4 L 18 24 L 0 12 L -18 24 L -12 4 L -26 -8 L -8 -8 Z" fill="#57534e" stroke="#ffffff" strokeWidth={3} />
                                </g>
                                <Tekst x={s([10.6, 59.72])[0] - 34} y={s([10.6, 59.72])[1] + 40} anker="end" str={36} farge="#44403c">
                                    Akershus festning
                                </Tekst>
                                <Kort x={s([12.4, 60.55])[0]} y={s([12.4, 60.55])[1]} linjer={['Byen tatt,', 'men ikke holdt']} kant={BLA} />
                            </Inn>
                        )}
                    </>
                )}

                {/* 1718 */}
                {modus === '1718' && (
                    <>
                        <Tekst x={s([15.4, 60.4])[0]} y={s([15.4, 60.4])[1]} farge="#1e3a8a" str={44}>
                            SVERIGE
                        </Tekst>
                        <Tekst x={s([8.2, 61.3])[0]} y={s([8.2, 61.3])[1]} farge="#7c2d12" str={44}>
                            NORGE
                        </Tekst>
                        {beat === 0 && (
                            <Inn>
                                <Kort x={s([15.6, 63.4])[0]} y={s([15.6, 63.4])[1]} linjer={['ca. 40 000 mann', 'mot Norge']} kant="#1e3a8a" str={42} />
                            </Inn>
                        )}
                        {beat >= 1 && (
                            <>
                                <Pil id="nk-h1" d={linje([[13.0, 59.2], [11.65, 59.12]])} farge={BLA} playing={playing && beat === 1} />
                                <Punkt x={s(HALDEN)[0]} y={s(HALDEN)[1]} />
                                <Tekst x={s(HALDEN)[0] - 22} y={s(HALDEN)[1] + 46} anker="end" str={38}>
                                    Fredriksten, Halden
                                </Tekst>
                            </>
                        )}
                        {beat >= 2 && (
                            <>
                                <Pil
                                    id="nk-h2"
                                    d={linje(beat >= 3 ? [[14.2, 63.2], [12.0, 63.35], [10.75, 63.42]] : [[14.2, 63.2], [12.4, 63.3]])}
                                    farge={LILLA}
                                    playing={playing && beat <= 3}
                                    varighet={beat === 3 ? 2.6 : 1.6}
                                />
                                <Kort x={s([14.6, 62.9])[0]} y={s([14.6, 62.9])[1]} linjer={['Armfeldt: ca. 10 000', 'mange fra Finland']} kant={LILLA} />
                            </>
                        )}
                        {beat >= 3 && (
                            <>
                                <Punkt x={s(TRONDHEIM)[0]} y={s(TRONDHEIM)[1]} />
                                <Tekst x={s(TRONDHEIM)[0] - 24} y={s(TRONDHEIM)[1] - 22} anker="end" str={40}>
                                    Trondheim
                                </Tekst>
                            </>
                        )}
                        {beat === 3 && (
                            <Inn forsinkelse={0.6}>
                                <Kort x={s([4.2, 63.0])[0]} y={s([4.2, 63.0])[1]} linjer={['august 1718', 'til midten av november']} kant={LILLA} />
                            </Inn>
                        )}
                        {beat === 4 && (
                            <Inn>
                                <Kryss x={s([11.1, 63.42])[0]} y={s([11.1, 63.42])[1] + 46} />
                                <Kort x={s([4.2, 63.0])[0]} y={s([4.2, 63.0])[1]} linjer={['Byen godt forsvart', 'hæren mangler mat']} kant={ROD} />
                            </Inn>
                        )}
                    </>
                )}

                {/* FJELLET */}
                {modus === 'fjellet' && (
                    <>
                        <Punkt x={s(TRONDHEIM)[0]} y={s(TRONDHEIM)[1]} />
                        <Tekst x={s(TRONDHEIM)[0] - 24} y={s(TRONDHEIM)[1] - 22} anker="end" str={42}>
                            Trondheim
                        </Tekst>
                        <Tekst x={s([14.0, 64.15])[0]} y={s([14.0, 64.15])[1]} farge="#1e3a8a" str={44}>
                            SVERIGE
                        </Tekst>
                        <Tekst x={s([12.2, 63.75])[0]} y={s([12.2, 63.75])[1]} farge="#0f172a" str={40}>
                            fjellet
                        </Tekst>
                        {beat === 0 && (
                            <Inn>
                                <Kort x={s([8.0, 62.75])[0]} y={s([8.0, 62.75])[1]} linjer={['Kongen er død:', 'Armfeldt vil hjem']} kant={LILLA} str={40} />
                            </Inn>
                        )}
                        {beat >= 1 && (
                            <Pil
                                id="nk-hjem"
                                d={linje([[10.75, 63.3], [11.3, 63.05], [11.9, 62.98], [12.6, 63.1], [13.3, 63.25]])}
                                farge={LILLA}
                                playing={playing && beat === 1}
                                varighet={3}
                            />
                        )}
                        {beat === 1 && (
                            <Inn forsinkelse={1}>
                                <Kort x={s([8.0, 62.75])[0]} y={s([8.0, 62.75])[1]} linjer={['Korteste vei:', 'over fjellet']} kant={LILLA} str={40} />
                            </Inn>
                        )}
                        {beat === 2 && (
                            <>
                                <Inn>
                                    <Kort x={s([8.0, 62.75])[0]} y={s([8.0, 62.75])[1]} linjer={['Midt på vinteren:', 'lite mat', 'dårlige klær', 'bitende kaldt']} kant="#0f172a" str={38} />
                                </Inn>
                            </>
                        )}
                    </>
                )}

                <motion.text
                    key={overskrift}
                    x={B / 2}
                    y={86}
                    textAnchor="middle"
                    fontSize={54}
                    fontWeight={900}
                    fill="#0f172a"
                    stroke="#ffffff"
                    strokeWidth={10}
                    paintOrder="stroke"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    {overskrift}
                </motion.text>
            </svg>
            {modus === 'fjellet' && (
                <Oversiktskart utsnitt={TRONDELAG} etikett="Norden" plassering="nede-hoyre" />
            )}
        </div>
    );
}

/** Snø som faller, tegnet med faste frø så bildet blir likt fra gang til gang. */
function Sno() {
    const fnugg = useMemo(
        () =>
            Array.from({ length: 70 }, (_, i) => ({
                x: (i * 397) % B,
                y: (i * 211) % H,
                r: 3 + (i % 4),
            })),
        []
    );
    return (
        <g>
            {fnugg.map((f, i) => (
                <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#ffffff" opacity={0.85} />
            ))}
        </g>
    );
}
