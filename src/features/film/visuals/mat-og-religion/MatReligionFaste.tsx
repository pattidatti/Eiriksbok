import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Når man lar være å spise.
 *
 * «ramadan»: et bord under himmelen. Sola går fra daggry til solnedgang over tallerkenen som
 * står urørt, og til slutt en full og en tom tallerken.
 * «lengder»: jom kippur som 25 timeblokker, og fastetiden før påske som 40 dagruter. To ulike
 * enheter, så de står i hver sin rad med enheten skrevet ut.
 * «fest»: tre bord som tennes etter tur: id al-fitr, påske og sabbat.
 */

type Modus = 'ramadan' | 'lengder' | 'fest';

const B = 1600;
const H = 900;

function Vis({ nar, children, svak }: { nar: boolean; children: ReactNode; svak?: boolean }) {
    if (!nar) return null;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: svak ? 0.3 : 1 }}
            transition={{ duration: 0.6 }}
        >
            {children}
        </motion.g>
    );
}

function Tekst({
    x,
    y,
    children,
    size = 44,
    farge = '#0f172a',
    vekt = 700,
    anker = 'middle',
    kant = '#ffffff',
}: {
    x: number;
    y: number;
    children: ReactNode;
    size?: number;
    farge?: string;
    vekt?: number;
    anker?: 'start' | 'middle' | 'end';
    kant?: string;
}) {
    return (
        <text
            x={x}
            y={y}
            fontSize={size}
            fontWeight={vekt}
            fill={farge}
            textAnchor={anker}
            fontFamily="Outfit, Inter, sans-serif"
            stroke={kant}
            strokeWidth={size / 6}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

function Kryss({ x, y, r = 24 }: { x: number; y: number; r?: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={r + 8} fill="#fee2e2" stroke="#dc2626" strokeWidth={4} />
            <path
                d={`M ${-r / 2} ${-r / 2} L ${r / 2} ${r / 2} M ${r / 2} ${-r / 2} L ${-r / 2} ${r / 2}`}
                stroke="#dc2626"
                strokeWidth={8}
                strokeLinecap="round"
            />
        </g>
    );
}

/** Tallerken med mat (full) eller uten. */
function Tallerken({ x, y, full = true }: { x: number; y: number; full?: boolean }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <ellipse rx={110} ry={34} fill="#e2e8f0" stroke="#94a3b8" strokeWidth={4} />
            <ellipse rx={78} ry={22} fill="#f8fafc" />
            {full && (
                <>
                    <ellipse cx={-26} cy={-10} rx={30} ry={14} fill="#eab308" />
                    <circle cx={18} cy={-14} r={14} fill="#16a34a" />
                    <circle cx={38} cy={-6} r={11} fill="#dc2626" />
                    <ellipse cx={4} cy={-2} rx={22} ry={9} fill="#b45309" />
                </>
            )}
        </g>
    );
}

function Glass({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                d="M -26 -70 L 26 -70 L 20 10 L -20 10 Z"
                fill="#e0f2fe"
                stroke="#64748b"
                strokeWidth={4}
            />
            <path d="M -24 -40 L 24 -40 L 20 10 L -20 10 Z" fill="#7dd3fc" />
        </g>
    );
}

/* ----------------------------------- RAMADAN ----------------------------------- */

const HORISONT = 640;
const SENTER = 800;
const RADIUS_X = 620;
const RADIUS_Y = 440;

/** Punkt på solbuen. a = 0 er daggry (venstre), a = 1 er solnedgang (høyre). */
function bue(a: number): [number, number] {
    const v = Math.PI * (1 - a);
    return [SENTER + Math.cos(v) * RADIUS_X, HORISONT - Math.sin(v) * RADIUS_Y];
}

const BUESTEG = Array.from({ length: 13 }, (_, i) => bue(i / 12));

function Sol({ beat }: { beat: number }) {
    // Beat 0-1: høy middagssol. Beat 2: daggry. Beat 3: går over himmelen. Beat 4-5: borte.
    if (beat >= 4) return null;
    const fast = beat <= 1 ? bue(0.88) : bue(0);
    const gar = beat === 3;
    return (
        <motion.g
            key={`sol-${beat}`}
            initial={{ x: fast[0], y: fast[1] }}
            animate={
                gar
                    ? { x: BUESTEG.map((p) => p[0]), y: BUESTEG.map((p) => p[1]) }
                    : { x: fast[0], y: fast[1] }
            }
            transition={{ duration: gar ? 6 : 0, ease: 'linear' }}
        >
            <circle r={60} fill="#fbbf24" stroke="#fde68a" strokeWidth={14} />
        </motion.g>
    );
}

function Ramadan({ beat }: { beat: number }) {
    const himmel = beat >= 4 ? '#1e293b' : beat === 2 ? '#fcd9b6' : '#bae6fd';
    const dag = beat <= 3;
    return (
        <g>
            <motion.rect
                x={0}
                y={0}
                width={B}
                height={HORISONT}
                initial={false}
                animate={{ fill: himmel }}
                transition={{ duration: 1 }}
            />
            <rect
                x={0}
                y={HORISONT}
                width={B}
                height={H - HORISONT}
                fill={dag ? '#d6b98c' : '#78624a'}
            />
            {beat >= 4 &&
                [
                    [200, 180],
                    [420, 120],
                    [700, 220],
                    [1050, 150],
                    [1300, 240],
                    [1450, 110],
                ].map(([x, y]) => <circle key={x} cx={x} cy={y} r={4} fill="#f8fafc" />)}
            {beat >= 2 && beat <= 3 && (
                <>
                    <path
                        d={`M ${bue(0)[0]} ${HORISONT} A ${RADIUS_X} ${RADIUS_Y} 0 0 1 ${bue(1)[0]} ${HORISONT}`}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={5}
                        strokeDasharray="16 14"
                    />
                    <Tekst x={bue(0)[0] + 10} y={HORISONT + 130} size={46} farge="#9a3412">
                        Daggry
                    </Tekst>
                    <Tekst x={bue(1)[0] - 10} y={HORISONT + 130} size={46} farge="#9a3412">
                        Solnedgang
                    </Tekst>
                </>
            )}
            <Sol beat={beat} />
            {/* Bordet med maten */}
            {beat <= 3 && (
                <g>
                    <rect x={560} y={720} width={480} height={26} rx={10} fill="#7c4a1e" />
                    <Tallerken x={760} y={700} />
                    <Glass x={940} y={700} />
                </g>
            )}
            <Vis nar={beat === 1}>
                <rect
                    x={300}
                    y={170}
                    width={1000}
                    height={250}
                    rx={28}
                    fill="#ffffff"
                    opacity={0.95}
                />
                <Tekst x={800} y={250} size={56} vekt={900}>
                    Å faste
                </Tekst>
                <Tekst x={800} y={320} size={40}>
                    = la være å spise, og noen ganger drikke,
                </Tekst>
                <Tekst x={800} y={380} size={40}>
                    helt eller delvis i et bestemt tidsrom
                </Tekst>
            </Vis>
            <Vis nar={beat === 2}>
                <Tekst x={800} y={330} size={88} vekt={900} farge={FARGE.islam}>
                    Ramadan
                </Tekst>
                <Tekst x={800} y={410} size={48}>
                    en hel måned med faste
                </Tekst>
            </Vis>
            <Vis nar={beat === 0}>
                <Kryss x={1090} y={680} />
            </Vis>
            <Vis nar={beat === 3}>
                <Tekst x={800} y={520} size={44} farge="#7c2d12">
                    ingen mat og ingen drikke
                </Tekst>
                <Kryss x={1090} y={680} />
            </Vis>
            <Vis nar={beat === 4}>
                <Tekst x={800} y={400} size={76} vekt={900} farge="#fde68a" kant="#1e293b">
                    Trene viljen
                </Tekst>
                <Tekst x={800} y={500} size={50} farge="#e2e8f0" kant="#1e293b">
                    og tenke på noe større enn seg selv
                </Tekst>
            </Vis>
            <Vis nar={beat >= 5}>
                <Tallerken x={460} y={740} />
                <Tallerken x={1140} y={740} full={false} />
                <Tekst x={460} y={520} size={46} farge="#fde68a" kant="#1e293b">
                    Mer takknemlig
                </Tekst>
                <Tekst x={460} y={580} size={46} farge="#fde68a" kant="#1e293b">
                    for maten
                </Tekst>
                <Tekst x={1140} y={520} size={46} farge="#e2e8f0" kant="#1e293b">
                    Tenker på dem som
                </Tekst>
                <Tekst x={1140} y={580} size={46} farge="#e2e8f0" kant="#1e293b">
                    ikke har nok å spise
                </Tekst>
            </Vis>
        </g>
    );
}

/* ----------------------------------- LENGDER ----------------------------------- */

function Lengder({ beat }: { beat: number }) {
    const timeB = 46;
    const timeX0 = 800 - (25 * timeB + 24 * 6) / 2;
    const dagB = 54;
    const dagX0 = 800 - (20 * dagB + 19 * 8) / 2 - 60;
    return (
        <g>
            <rect width={B} height={H} fill="#f8fafc" />
            {/* Jom kippur: 25 timer */}
            <Vis nar svak={beat >= 2}>
                <Tekst x={800} y={200} size={52} vekt={900} farge={FARGE.jodisk}>
                    Jom kippur, forsoningsdagen
                </Tekst>
                {Array.from({ length: 25 }, (_, i) => (
                    <motion.rect
                        key={i}
                        x={timeX0 + i * (timeB + 6)}
                        y={240}
                        width={timeB}
                        height={70}
                        rx={8}
                        fill="#60a5fa"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: beat === 0 ? 0.3 + i * 0.08 : 0, duration: 0.3 }}
                    />
                ))}
                <Tekst x={800} y={370} size={44}>
                    25 timer faste: én blokk er én time
                </Tekst>
            </Vis>
            <Vis nar={beat === 1}>
                <path
                    d="M 800 420 l 16 34 l 37 4 l -28 25 l 8 37 l -33 -19 l -33 19 l 8 -37 l -28 -25 l 37 -4 Z"
                    fill="#fbbf24"
                />
                <Tekst x={800} y={600} size={52} vekt={800}>
                    Den helligste dagen i det jødiske året
                </Tekst>
            </Vis>
            {/* Fastetiden: 40 dager før påske */}
            <Vis nar={beat >= 2}>
                <Tekst x={800} y={470} size={46} vekt={900} farge={FARGE.kristen}>
                    Vestlig kristendom: fastetid før påske
                </Tekst>
                {Array.from({ length: 40 }, (_, i) => {
                    const rad = Math.floor(i / 20);
                    const kol = i % 20;
                    return (
                        <motion.rect
                            key={i}
                            x={dagX0 + kol * (dagB + 8)}
                            y={510 + rad * (dagB + 8)}
                            width={dagB}
                            height={dagB}
                            rx={6}
                            fill="#c4b5fd"
                            stroke={FARGE.kristen}
                            strokeWidth={2}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: beat === 2 ? 0.3 + i * 0.05 : 0, duration: 0.3 }}
                        />
                    );
                })}
                <g transform={`translate(${dagX0 + 20 * (dagB + 8) + 70} ${510 + dagB + 4})`}>
                    <rect x={-60} y={-42} width={120} height={84} rx={14} fill={FARGE.kristen} />
                    <text
                        x={0}
                        y={14}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        Påske
                    </text>
                </g>
                <Tekst x={800} y={700} size={42}>
                    40 dager: én rute er én dag
                </Tekst>
            </Vis>
            <Vis nar={beat >= 3}>
                <g transform="translate(560 790)">
                    <ellipse rx={46} ry={30} fill="#b45309" />
                    <ellipse cx={-4} cy={-2} rx={28} ry={16} fill="#dc6b4a" />
                </g>
                <Kryss x={650} y={790} />
                <Tekst x={700} y={805} size={44} anker="start">
                    Mange katolikker: ikke kjøtt
                </Tekst>
            </Vis>
        </g>
    );
}

/* ------------------------------------ FEST ------------------------------------ */

const FESTER = [
    { navn: 'Id al-fitr', under: 'når ramadan er over', farge: FARGE.islam, x: 330 },
    { navn: 'Påske', under: 'etter fasten', farge: FARGE.kristen, x: 800 },
    { navn: 'Sabbat', under: 'fredag kveld', farge: FARGE.jodisk, x: 1270 },
];

function Bord({ x, farge, lys }: { x: number; farge: string; lys: boolean }) {
    return (
        <motion.g
            initial={false}
            animate={{ opacity: lys ? 1 : 0.25 }}
            transition={{ duration: 0.8 }}
        >
            <ellipse cx={x} cy={600} rx={210} ry={130} fill={lys ? '#fef3c7' : '#e2e8f0'} />
            {/* Folk rundt bordet */}
            {[-170, -60, 60, 170].map((dx, i) => (
                <circle key={i} cx={x + dx} cy={i % 3 === 0 ? 470 : 450} r={26} fill={farge} />
            ))}
            <rect x={x - 170} y={560} width={340} height={90} rx={20} fill="#92400e" />
            {[-110, 0, 110].map((dx) => (
                <ellipse key={dx} cx={x + dx} cy={600} rx={42} ry={16} fill="#f8fafc" />
            ))}
            {lys &&
                [-30, 30].map((dx) => (
                    <g key={dx}>
                        <rect x={x + dx - 6} y={520} width={12} height={40} fill="#fafaf9" />
                        <ellipse cx={x + dx} cy={512} rx={7} ry={12} fill="#f59e0b" />
                    </g>
                ))}
        </motion.g>
    );
}

function Fest({ beat }: { beat: number }) {
    return (
        <g>
            <rect width={B} height={H} fill="#fff7ed" />
            {FESTER.map((f, i) => {
                const lys = beat === 0 ? false : beat >= 4 ? true : beat === i + 1;
                return (
                    <g key={f.navn}>
                        <Bord x={f.x} farge={f.farge} lys={lys} />
                        <motion.g
                            initial={false}
                            animate={{ opacity: lys || beat === 0 ? 1 : 0.35 }}
                        >
                            <Tekst x={f.x} y={300} size={58} vekt={900} farge={f.farge}>
                                {f.navn}
                            </Tekst>
                            <Tekst x={f.x} y={360} size={38}>
                                {f.under}
                            </Tekst>
                        </motion.g>
                    </g>
                );
            })}
            <Vis nar={beat === 0}>
                <Tekst x={800} y={820} size={46} farge="#7c2d12">
                    Mat når noe spesielt skjer
                </Tekst>
            </Vis>
            <Vis nar={beat >= 4}>
                <Tekst x={800} y={820} size={46} farge="#7c2d12">
                    Maten markerer at noe spesielt skjer
                </Tekst>
            </Vis>
        </g>
    );
}

/* ------------------------------------ FASTE ------------------------------------ */

const OVERSKRIFT: Record<Modus, (string | null)[]> = {
    ramadan: [
        'Når man lar være',
        'Hva er faste?',
        'Islam',
        'Fra daggry til solnedgang',
        'Hvorfor faste?',
        'Hvorfor faste?',
    ],
    lengder: ['Jødedommen', 'Jødedommen', 'Kristendommen', 'Kristendommen'],
    fest: ['Faste skaper fellesskap', 'Islam', 'Kristendommen', 'Jødedommen', 'Tre festmåltider'],
};

export function MatReligionFaste({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'ramadan';
    const liste = OVERSKRIFT[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f8fafc' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'ramadan' && <Ramadan beat={beat} />}
                {modus === 'lengder' && <Lengder beat={beat} />}
                {modus === 'fest' && <Fest beat={beat} />}
            </svg>
            <Brikke
                tekst={tekst}
                tone={modus === 'ramadan' && beat >= 4 ? 'lys' : 'mork'}
                nokkel={`${modus}-${beat}`}
            />
        </div>
    );
}
