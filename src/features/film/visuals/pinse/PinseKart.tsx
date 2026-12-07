import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { FARGE } from './felles';

/**
 * Kartene i pinsefilmen.
 * «nasjoner»: de femten folkene og landområdene i lista i Apostlenes gjerninger 2, med
 * Jerusalem i midten. Retningene og dagens land er de samme som i artikkelens PinseNasjoner.
 * Ingen piler: teksten sier hvor folkene kom fra, ikke hvordan noe spredte seg.
 * «azusa»: pinsebevegelsen. Los Angeles 1906, Barratt i New York, møtene i Kristiania.
 */

type Modus = 'nasjoner' | 'azusa';
type Retning = 'hjemme' | 'ost' | 'nord' | 'sor' | 'vest';

const B = 1600;
const H = 900;

const RAMME: Record<Modus, Utsnitt | undefined> = {
    nasjoner: [
        [6, 20],
        [64, 47],
    ],
    azusa: undefined,
};

const UTSNITT: Record<Modus, [[number, number], [number, number]]> = {
    nasjoner: [
        [6, 20],
        [64, 47],
    ],
    azusa: [
        [-128, 22],
        [32, 66],
    ],
};

const RETNING: Record<Retning, { farge: string; fra: number; navn: string }> = {
    hjemme: { farge: '#e11d48', fra: 0, navn: 'Hjemme' },
    ost: { farge: '#d97706', fra: 1, navn: 'Øst' },
    nord: { farge: '#0284c7', fra: 2, navn: 'Nord' },
    sor: { farge: '#059669', fra: 3, navn: 'Sør' },
    vest: { farge: '#7c3aed', fra: 3, navn: 'Vest' },
};

/** Folk og land i lista, med omtrentlig midtpunkt og hvor navnet står. */
const NASJONER: {
    navn: string;
    ll: [number, number];
    r: Retning;
    dx: number;
    dy: number;
    anker: 'start' | 'middle' | 'end';
}[] = [
    { navn: 'Partere', ll: [57, 36.5], r: 'ost', dx: 0, dy: -24, anker: 'middle' },
    { navn: 'Medere', ll: [48.5, 35.6], r: 'ost', dx: 0, dy: -24, anker: 'middle' },
    { navn: 'Elamitter', ll: [49, 31.2], r: 'ost', dx: 22, dy: 10, anker: 'start' },
    { navn: 'Mesopotamia', ll: [43.8, 33.2], r: 'ost', dx: 0, dy: 44, anker: 'middle' },
    { navn: 'Judea', ll: [35.0, 31.0], r: 'hjemme', dx: -22, dy: 30, anker: 'end' },
    { navn: 'Kappadokia', ll: [35.5, 38.6], r: 'nord', dx: 22, dy: 10, anker: 'start' },
    { navn: 'Pontos', ll: [37, 40.9], r: 'nord', dx: 0, dy: -24, anker: 'middle' },
    { navn: 'Asia', ll: [27.8, 38.6], r: 'nord', dx: -22, dy: 10, anker: 'end' },
    { navn: 'Frygia', ll: [31, 39.6], r: 'nord', dx: 0, dy: -24, anker: 'middle' },
    { navn: 'Pamfylia', ll: [31, 36.9], r: 'nord', dx: 0, dy: 44, anker: 'middle' },
    { navn: 'Egypt', ll: [30.5, 26.5], r: 'sor', dx: 0, dy: 46, anker: 'middle' },
    { navn: 'Libya', ll: [21.5, 31.5], r: 'sor', dx: 0, dy: 46, anker: 'middle' },
    { navn: 'Roma', ll: [12.5, 41.9], r: 'vest', dx: 0, dy: -24, anker: 'middle' },
    { navn: 'Kreta', ll: [24.9, 35.2], r: 'vest', dx: 0, dy: 46, anker: 'middle' },
    { navn: 'Arabia', ll: [45, 24], r: 'sor', dx: 0, dy: 46, anker: 'middle' },
];

const JERUSALEM: [number, number] = [35.2, 31.8];
const LOS_ANGELES: [number, number] = [-118.24, 34.05];
const NEW_YORK: [number, number] = [-74, 40.7];
const KRISTIANIA: [number, number] = [10.75, 59.9];

const TEKST: Record<Modus, string[]> = {
    nasjoner: [
        'Teksten: jøder fra alle folkeslag under himmelen',
        'Lengst i øst: parterne',
        'Mot nord: dagens Tyrkia',
        'Mot sør og vest',
        'Den norske kirke: kirken skal favne hele verden',
    ],
    azusa: [
        'Pinsebevegelsen',
        'Los Angeles, fra 14. april 1906',
        'Barratt leser om vekkelsen',
        'Romjulen 1906: Kristiania',
    ],
};

function Navn({
    x,
    y,
    tekst,
    farge = FARGE.tekst,
    anker = 'middle',
    str = 30,
}: {
    x: number;
    y: number;
    tekst: string;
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
            strokeWidth={7}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

function Stjerne({ x, y, r, farge }: { x: number; y: number; r: number; farge: string }) {
    const pkt = Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rr = i % 2 === 0 ? r : r * 0.45;
        return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`;
    }).join(' ');
    return <polygon points={pkt} fill={farge} stroke="#ffffff" strokeWidth={4} />;
}

/** Et sted på Amerika-kartet: prikk, navn og en forklaring under. */
function Sted({
    x,
    y,
    navn,
    under,
    farge,
    anker,
    ned = 0,
}: {
    x: number;
    y: number;
    navn: string;
    under: string;
    farge: string;
    anker: 'start' | 'end';
    ned?: number;
}) {
    const dx = anker === 'start' ? 26 : -26;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <circle cx={x} cy={y} r={34} fill={farge} opacity={0.18}>
                <animate attributeName="r" values="18;40;18" dur="2.4s" repeatCount="indefinite" />
            </circle>
            <circle cx={x} cy={y} r={14} fill={farge} stroke="#ffffff" strokeWidth={4} />
            <Navn x={x + dx} y={y + 2 + ned} tekst={navn} anker={anker} str={38} farge={farge} />
            <Navn x={x + dx} y={y + 42 + ned} tekst={under} anker={anker} str={28} />
        </motion.g>
    );
}

export function PinseKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'nasjoner';
    const { geographies } = useFilmVerden(RAMME[modus]);
    const utsnitt = UTSNITT[modus];
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [50, 120],
                    [B - 50, H - 30],
                ],
                { type: 'MultiPoint', coordinates: [utsnitt[0], utsnitt[1]] } as never
            ),
        [utsnitt]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: [number, number]) => projeksjon(ll) as [number, number];
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    const synlige = NASJONER.filter((n) => RETNING[n.r].fra <= beat);
    const [jx, jy] = p(JERUSALEM);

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
                        fill={
                            modus === 'azusa' && (String(g.id) === '840' || String(g.id) === '578')
                                ? '#fef3c7'
                                : '#f5f0e6'
                        }
                        stroke="#a8a29e"
                        strokeWidth={1.2}
                    />
                ))}

                {modus === 'nasjoner' && (
                    <>
                        {beat >= 4 && (
                            <motion.circle
                                cx={jx}
                                cy={jy}
                                r={560}
                                fill="#fde68a"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 0.25 }}
                                transition={{ duration: 1.2 }}
                            />
                        )}
                        {synlige.map((n) => {
                            const [x, y] = p(n.ll);
                            const r = RETNING[n.r];
                            const ny = r.fra === beat;
                            return (
                                <motion.g
                                    key={n.navn}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.5, delay: ny ? 0.3 : 0 }}
                                >
                                    <circle
                                        cx={x}
                                        cy={y}
                                        r={13}
                                        fill={r.farge}
                                        stroke="#ffffff"
                                        strokeWidth={4}
                                    />
                                    <Navn
                                        x={x + n.dx}
                                        y={y + n.dy}
                                        tekst={n.navn}
                                        anker={n.anker}
                                        farge={r.farge}
                                    />
                                </motion.g>
                            );
                        })}
                        <Stjerne x={jx} y={jy - 2} r={20} farge="#e11d48" />
                        <Navn x={jx - 28} y={jy - 10} tekst="Jerusalem" anker="end" str={32} />
                        {/* Teller nede til venstre, over Sahara */}
                        <g>
                            <rect
                                x={70}
                                y={H - 150}
                                width={370}
                                height={104}
                                rx={20}
                                fill="#ffffff"
                                opacity={0.95}
                            />
                            <text
                                x={100}
                                y={H - 80}
                                fontSize={56}
                                fontWeight={900}
                                fill={FARGE.tekst}
                            >
                                {synlige.length}
                            </text>
                            <text x={200} y={H - 106} fontSize={28} fontWeight={800} fill="#334155">
                                av 15 folk
                            </text>
                            <text x={200} y={H - 72} fontSize={28} fontWeight={800} fill="#334155">
                                og landområder
                            </text>
                        </g>
                    </>
                )}

                {modus === 'azusa' && (
                    <>
                        {beat >= 1 && (
                            <Sted
                                {...xy(p(LOS_ANGELES))}
                                navn="Los Angeles"
                                under="William Seymour"
                                farge={FARGE.rod}
                                anker="start"
                            />
                        )}
                        {beat >= 2 && (
                            <Sted
                                {...xy(p(NEW_YORK))}
                                navn="New York"
                                under="Barratt leser"
                                farge="#1d4ed8"
                                anker="end"
                            />
                        )}
                        {beat >= 3 && (
                            <>
                                <motion.path
                                    d={bue(p(NEW_YORK), p(KRISTIANIA))}
                                    fill="none"
                                    stroke="#1d4ed8"
                                    strokeWidth={5}
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{ duration: 1.6 }}
                                />
                                <Sted
                                    {...xy(p(KRISTIANIA))}
                                    navn="Kristiania"
                                    under="vekkelsesmøter"
                                    farge={FARGE.rod}
                                    anker="end"
                                    ned={60}
                                />
                            </>
                        )}
                    </>
                )}
            </svg>
            <div className="absolute inset-x-0 flex justify-center" style={{ top: '4%' }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={tekst}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="px-6 py-2.5 rounded-2xl bg-white/95 text-slate-900 font-black text-2xl md:text-4xl shadow-xl whitespace-nowrap"
                    >
                        {tekst}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

function xy([x, y]: [number, number]) {
    return { x, y };
}

/** En bue over Atlanterhavet mellom to punkter. */
function bue([x1, y1]: [number, number], [x2, y2]: [number, number]) {
    const mx = (x1 + x2) / 2;
    const my = Math.min(y1, y2) - 120;
    return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}
