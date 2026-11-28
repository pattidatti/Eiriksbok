import { useMemo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Kart.
 * «retning»: små rom spredt på kartet, sett ovenfra. Moskeene snur seg mot Mekka, synagogene
 * mot Jerusalem, og kirkene peker alle samme vei: mot øst. Plasseringene er eksempler, og
 * retningene er tegnet rett på kartet, ikke målt.
 * «sieidi»: Finnmark. Byggene forsvinner, en stor stein i landskapet, offersteinen ved Kvalsund
 * og stedsnavnet i Kautokeino.
 */

type Modus = 'retning' | 'sieidi';

const B = 1600;
const H = 900;

const RAMME: Record<Modus, Utsnitt> = {
    retning: [
        [-14, 14],
        [62, 63],
    ],
    sieidi: [
        [19.5, 68.6],
        [30.5, 71.2],
    ],
};

const MEKKA: [number, number] = [39.83, 21.42];
const JERUSALEM: [number, number] = [35.23, 31.78];

const MOSKEER: [number, number][] = [
    [-7.6, 33.6],
    [10.2, 36.8],
    [31.2, 30.0],
    [29.0, 41.0],
    [44.4, 33.3],
    [55.3, 25.2],
    [18.0, 59.3],
];
const SYNAGOGER: [number, number][] = [
    [-0.1, 51.5],
    [2.35, 48.85],
    [13.4, 52.5],
    [21.0, 52.2],
    [12.5, 41.9],
    [-3.7, 40.4],
];
const KIRKER: [number, number][] = [
    [6.0, 60.5],
    [-6.5, 53.3],
    [8.5, 47.2],
    [24.0, 45.5],
    [16.0, 49.8],
    [23.7, 38.0],
    [-8.6, 41.2],
];

const KVALSUND: [number, number] = [24.0, 70.5];
const KAUTOKEINO: [number, number] = [23.04, 69.01];

const TEKST: Record<Modus, string[]> = {
    retning: [
        'Jødedom, kristendom og islam: rom som peker',
        'Moskeen: mot Kaba i Mekka',
        'Synagogen: mot Jerusalem',
        'Mange kirker: mot øst',
    ],
    sieidi: [
        'Alle rommene: bygget av mennesker',
        'Samisk religion: det hellige finner du',
        'Sieidi: ofte en stor stein',
        'Offersteinen ved Kvalsund',
        'Ingen dør, benker eller prekestol',
        'Ordet lever videre i stedsnavn',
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

/** Et lite rom sett ovenfra. Spissen viser hvilken vei rommet vender. */
function Rom({ x, y, vinkel, farge }: { x: number; y: number; vinkel: number; farge: string }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${vinkel})`}>
            <rect
                x={-20}
                y={-15}
                width={34}
                height={30}
                rx={5}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={6}
            />
            <path d="M 14 -15 L 30 0 L 14 15 Z" fill={farge} />
        </g>
    );
}

function Gruppe({
    punkter,
    mal,
    farge,
    p,
    lys,
}: {
    punkter: [number, number][];
    mal: [number, number] | 'ost';
    farge: string;
    p: (ll: [number, number]) => [number, number];
    lys: boolean;
}) {
    const [mx, my] = mal === 'ost' ? [0, 0] : p(mal);
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: lys ? 1 : 0.35 }}
            transition={{ duration: 0.6 }}
        >
            {punkter.map((ll, i) => {
                const [x, y] = p(ll);
                const vinkel = mal === 'ost' ? 0 : (Math.atan2(my - y, mx - x) * 180) / Math.PI;
                const lengde = mal === 'ost' ? 90 : Math.hypot(mx - x, my - y) - 30;
                const rad = (vinkel * Math.PI) / 180;
                return (
                    <g key={i}>
                        {mal !== 'ost' && (
                            <motion.line
                                x1={x}
                                y1={y}
                                x2={x + Math.cos(rad) * lengde}
                                y2={y + Math.sin(rad) * lengde}
                                stroke={farge}
                                strokeWidth={4}
                                opacity={0.6}
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 1.2, delay: 0.1 * i }}
                            />
                        )}
                        <Rom x={x} y={y} vinkel={vinkel} farge={farge} />
                    </g>
                );
            })}
        </motion.g>
    );
}

function Retning({ beat, p }: { beat: number; p: (ll: [number, number]) => [number, number] }) {
    const [mx, my] = p(MEKKA);
    const [jx, jy] = p(JERUSALEM);
    return (
        <g>
            <circle cx={mx} cy={my} r={20} fill={FARGE.islam} stroke="#ffffff" strokeWidth={5} />
            <Navn x={mx + 32} y={my + 12} anker="start" farge={FARGE.islam}>
                Mekka
            </Navn>
            <circle cx={jx} cy={jy} r={20} fill={FARGE.jodisk} stroke="#ffffff" strokeWidth={5} />
            <Navn x={jx - 32} y={jy + 12} anker="end" farge={FARGE.jodisk}>
                Jerusalem
            </Navn>
            {beat >= 1 && (
                <Gruppe punkter={MOSKEER} mal={MEKKA} farge={FARGE.islam} p={p} lys={beat === 1} />
            )}
            {beat >= 2 && (
                <Gruppe
                    punkter={SYNAGOGER}
                    mal={JERUSALEM}
                    farge={FARGE.jodisk}
                    p={p}
                    lys={beat === 2}
                />
            )}
            {beat >= 3 && (
                <>
                    <Gruppe punkter={KIRKER} mal="ost" farge={FARGE.kristen} p={p} lys />
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        <circle cx={1480} cy={300} r={46} fill="#fbbf24" />
                        <Navn x={1480} y={400} farge="#b45309">
                            Øst
                        </Navn>
                    </motion.g>
                </>
            )}
            <Navn x={B - 30} y={H - 26} anker="end" str={26} farge="#475569">
                Skisse: eksempler, retningene er forenklet
            </Navn>
        </g>
    );
}

/** Byggene vi har sett, som små silhuetter. */
function Byggene() {
    const bygg = [
        {
            navn: 'Moské',
            farge: FARGE.islam,
            d: 'M -60 60 L -60 0 Q 0 -70 60 0 L 60 60 Z M 75 60 L 75 -60 L 90 -60 L 90 60 Z',
        },
        {
            navn: 'Kirke',
            farge: FARGE.kristen,
            d: 'M -70 60 L -70 0 L 0 -30 L 70 0 L 70 60 Z M 30 0 L 30 -80 L 45 -100 L 60 -80 L 60 0 Z',
        },
        {
            navn: 'Tempel',
            farge: FARGE.hindu,
            d: 'M -70 60 L -70 10 L -20 10 L -20 -30 L 0 -90 L 20 -30 L 20 10 L 70 10 L 70 60 Z',
        },
        {
            navn: 'Stupa',
            farge: FARGE.buddhist,
            d: 'M -80 60 L -80 40 L -65 40 A 65 65 0 0 1 65 40 L 80 40 L 80 60 Z M -8 -25 L -8 -90 L 8 -90 L 8 -25 Z',
        },
    ];
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
        >
            <rect x={150} y={250} width={1300} height={420} rx={30} fill="#ffffff" opacity={0.94} />
            {bygg.map((b, i) => (
                <g key={b.navn} transform={`translate(${340 + i * 310} 430)`}>
                    <path d={b.d} fill={b.farge} />
                    <Navn x={0} y={130} farge={b.farge}>
                        {b.navn}
                    </Navn>
                </g>
            ))}
        </motion.g>
    );
}

/** En stor stein på en haug, tegnet som et lite bilde. */
function Steinen({ x, y }: { x: number; y: number }) {
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <rect
                x={x}
                y={y}
                width={420}
                height={300}
                rx={24}
                fill="#e0f2fe"
                stroke="#ffffff"
                strokeWidth={8}
            />
            <path
                d={`M ${x + 4} ${y + 296} Q ${x + 210} ${y + 170} ${x + 416} ${y + 296} Z`}
                fill="#86a36b"
            />
            <path
                d={`M ${x + 140} ${y + 230} Q ${x + 130} ${y + 120} ${x + 200} ${y + 95} Q ${x + 280} ${y + 90} ${x + 290} ${y + 170} Q ${x + 300} ${y + 225} ${x + 270} ${y + 235} Z`}
                fill="#78716c"
            />
            <path
                d={`M ${x + 180} ${y + 130} Q ${x + 210} ${y + 115} ${x + 240} ${y + 125}`}
                stroke="#a8a29e"
                strokeWidth={8}
                fill="none"
            />
            <Navn x={x + 210} y={y + 60} str={34}>
                Ofte en stor stein
            </Navn>
        </motion.g>
    );
}

function Sieidi({ beat, p }: { beat: number; p: (ll: [number, number]) => [number, number] }) {
    const [kx, ky] = p(KVALSUND);
    const [ax, ay] = p(KAUTOKEINO);
    return (
        <g>
            <AnimatePresence>{beat === 0 && <Byggene key="bygg" />}</AnimatePresence>
            {beat === 2 && <Steinen x={1060} y={520} />}
            {beat >= 3 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    {beat === 4 && (
                        <>
                            {[70, 130, 190].map((r) => (
                                <circle
                                    key={r}
                                    cx={kx}
                                    cy={ky}
                                    r={r}
                                    fill="none"
                                    stroke={FARGE.samisk}
                                    strokeWidth={4}
                                    opacity={0.5}
                                />
                            ))}
                        </>
                    )}
                    <circle
                        cx={kx}
                        cy={ky}
                        r={22}
                        fill={FARGE.samisk}
                        stroke="#ffffff"
                        strokeWidth={5}
                    />
                    <Navn x={kx + 40} y={ky - 8} anker="start" farge={FARGE.samisk}>
                        Ákkánjárstábba
                    </Navn>
                    <Navn x={kx + 40} y={ky + 34} anker="start" str={30}>
                        Kvalsund, Hammerfest
                    </Navn>
                </motion.g>
            )}
            {beat >= 5 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                >
                    <circle
                        cx={ax}
                        cy={ay}
                        r={22}
                        fill={FARGE.samisk}
                        stroke="#ffffff"
                        strokeWidth={5}
                    />
                    <Navn x={ax + 40} y={ay - 8} anker="start" farge={FARGE.samisk}>
                        Geađgesieidi
                    </Navn>
                    <Navn x={ax + 40} y={ay + 34} anker="start" str={30}>
                        stedsnavn i Kautokeino
                    </Navn>
                </motion.g>
            )}
        </g>
    );
}

export function HelligeRomKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'retning';
    const { geographies } = useFilmVerden(modus === 'sieidi' ? RAMME.sieidi : undefined);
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
    const p = (ll: [number, number]) => projeksjon(ll) as [number, number];
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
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
                        fill={modus === 'sieidi' ? '#e7ead9' : '#f5f0e6'}
                        stroke="#a8a29e"
                        strokeWidth={1}
                    />
                ))}
                {modus === 'retning' && <Retning beat={beat} p={p} />}
                {modus === 'sieidi' && <Sieidi beat={beat} p={p} />}
            </svg>
            <AnimatePresence>
                {modus === 'sieidi' && beat >= 1 && (
                    <Oversiktskart
                        utsnitt={RAMME.sieidi}
                        omrade={[
                            [2, 56],
                            [34, 72],
                        ]}
                        plassering="nede-venstre"
                        etikett="Norge"
                    />
                )}
            </AnimatePresence>
            <AnimatePresence>
                {modus === 'sieidi' && beat === 4 && (
                    <motion.div
                        key="ingen"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute right-[4%] bottom-[8%] px-6 py-4 rounded-2xl bg-white/95 shadow-xl"
                    >
                        {['Dør', 'Benker', 'Prekestol'].map((t) => (
                            <div
                                key={t}
                                className="flex items-center gap-3 text-3xl font-bold text-slate-800"
                            >
                                <span>{t}</span>
                                <span className="text-red-600 font-black">✕</span>
                            </div>
                        ))}
                        <div className="mt-2 text-3xl font-black" style={{ color: FARGE.samisk }}>
                            Midtpunktet: i landskapet
                        </div>
                    </motion.div>
                )}
                {modus === 'sieidi' && beat === 5 && (
                    <motion.div
                        key="misjon"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute right-[3%] top-[48%] px-6 py-4 rounded-2xl bg-white/95 shadow-xl text-center"
                    >
                        <div className="text-2xl font-bold text-slate-500">
                            Fra slutten av 1600-tallet
                        </div>
                        <div className="text-3xl font-black text-slate-900">
                            Misjonærene arbeidet hardt
                        </div>
                        <div className="text-3xl font-black text-slate-900">
                            for å få slutt på samisk religion
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
