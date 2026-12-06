import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { Flame } from 'lucide-react';
import { useFilmVerden, type Utsnitt } from '../../kart/useFilmVerden';
import { Oversiktskart } from '../../kart/Oversiktskart';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Kart med dagens grenser (merket omtrentlig).
 *
 * «jul»: Norden med jólablót før kristendommen, resten av Europa med jul 25. desember, og
 * Norge som legger feiringen til samme dag på 900-tallet. Ingen piler: artikkelen sier ikke
 * hvordan skikken flyttet seg, bare at Håkon den gode bestemte datoen.
 * «jerusalem»: hanukka-lysene, og Jerusalem der tempelet ble innviet på nytt.
 */

type Modus = 'jul' | 'jerusalem';
type LL = [number, number];

const B = 1600;
const H = 900;
const NORGE = 578;

const UTSNITT: Record<Modus, Utsnitt> = {
    jul: [
        [-20, 40],
        [55, 71],
    ],
    jerusalem: [
        [24, 27],
        [42, 38],
    ],
};

const JERUSALEM: LL = [35.21, 31.77];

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

/** Kortet ligger over Atlanterhavet nord for Storbritannia, unna Norden. */
const HAV_JUL: CSSProperties = { left: '2%', top: '16%', width: '31%' };
/** Over Middelhavet vest for Kypros. */
const HAV_JERUSALEM: CSSProperties = { left: '3%', top: '18%', width: '38%' };

function JulKort({ beat }: { beat: number }) {
    return (
        <AnimatePresence mode="wait">
            {beat === 0 && (
                <Kort key="k0" plass={HAV_JUL}>
                    <div className="text-3xl font-black text-slate-800">Eldre skikker</div>
                    <div className="text-2xl font-bold text-slate-500">enn kristendommen</div>
                </Kort>
            )}
            {(beat === 1 || beat === 2) && (
                <Kort key="k1" plass={HAV_JUL}>
                    <div className="text-2xl font-bold text-slate-500">
                        Før kristendommen, i Norden:
                    </div>
                    <div className="text-3xl font-black text-orange-700">Jólablót</div>
                    <div className="text-2xl font-bold text-slate-700">en midtvinterfest</div>
                    {beat === 2 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mt-2 text-2xl font-bold text-slate-700 leading-snug"
                        >
                            Folk ofret dyr og drakk øl til ære for gudene, for gode år
                        </motion.div>
                    )}
                </Kort>
            )}
            {beat === 3 && (
                <Kort key="k3" plass={HAV_JUL}>
                    <div className="text-2xl font-bold text-slate-500">Resten av Europa:</div>
                    <div className="text-3xl font-black" style={{ color: FARGE.kristen }}>
                        Jul 25. desember
                    </div>
                </Kort>
            )}
            {beat >= 4 && (
                <Kort key="k4" plass={HAV_JUL}>
                    <div className="text-2xl font-bold text-slate-500">900-tallet, Norge:</div>
                    <div className="text-3xl font-black text-slate-900">Håkon den gode</div>
                    <div className="text-2xl font-bold" style={{ color: FARGE.kristen }}>
                        legger feiringen til 25. desember
                    </div>
                </Kort>
            )}
        </AnimatePresence>
    );
}

/** Åtte lys som tennes ett etter ett. Animasjonen ender med alle åtte tent (guiden §3c punkt 49). */
function Lysrekke() {
    return (
        <div className="flex gap-2 mt-3 items-end">
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center" style={{ width: 34 }}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.3 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + i * 0.45 }}
                    >
                        <Flame size={30} color="#f59e0b" fill="#fbbf24" />
                    </motion.div>
                    <div
                        className="rounded-sm"
                        style={{ width: 12, height: 54, background: '#bfdbfe' }}
                    />
                    <div className="text-base font-bold text-slate-500">{i + 1}</div>
                </div>
            ))}
        </div>
    );
}

function JerusalemKort({ beat }: { beat: number }) {
    return (
        <AnimatePresence mode="wait">
            {beat === 0 && (
                <Kort key="j0" plass={HAV_JERUSALEM}>
                    <div className="text-3xl font-black" style={{ color: FARGE.jodisk }}>
                        Hanukka
                    </div>
                    <div className="text-2xl font-bold text-slate-700">
                        Jøder tenner lys hjemme, hver dag i åtte dager
                    </div>
                    <Lysrekke />
                </Kort>
            )}
            {beat >= 1 && (
                <Kort key="j1" plass={HAV_JERUSALEM}>
                    <div className="text-2xl font-bold text-slate-500">Lysene minner om:</div>
                    <div className="text-3xl font-black" style={{ color: FARGE.jodisk }}>
                        Tempelet i Jerusalem ble innviet på nytt
                    </div>
                </Kort>
            )}
        </AnimatePresence>
    );
}

export function FridagerKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'jul';
    const utsnitt = UTSNITT[modus];
    const { geographies } = useFilmVerden(utsnitt);
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [40, 120],
                    [B - 40, H - 10],
                ],
                { type: 'MultiPoint', coordinates: utsnitt } as never
            ),
        [utsnitt]
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const p = (ll: LL) => projeksjon(ll) as [number, number];

    const norgeFylt = modus === 'jul' && beat >= 4;
    const ilder: LL[] = [
        [10.5, 60.5],
        [15.5, 62],
        [12, 57.5],
        [9.5, 56],
        [17.5, 59.5],
    ];
    const [jx, jy] = p(JERUSALEM);
    const [nx, ny] = p([16, 64.5]);
    const [ex, ey] = p([9, 48]);

    const tekster: Record<Modus, string[]> = {
        jul: [
            'Eldre enn kristendommen',
            'Jólablót i Norden',
            'For gode år',
            'Jul i Europa',
            'Samme dag i Norge',
        ],
        jerusalem: ['Hanukka', 'Jerusalem'],
    };
    const liste = tekster[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];

    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bfdbfe' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 w-full h-full"
            >
                {geographies.map((g, i) => {
                    const id = Number(g.id);
                    const rodt = id === NORGE && norgeFylt;
                    return (
                        <path
                            key={`${g.id ?? 'x'}-${i}`}
                            d={sti(g as never) ?? undefined}
                            fill={rodt ? '#fca5a5' : '#f5f0e6'}
                            stroke={rodt ? FARGE.kristen : '#a8a29e'}
                            strokeWidth={rodt ? 3 : 1}
                        />
                    );
                })}
                {modus === 'jul' && (
                    <>
                        {beat >= 1 &&
                            beat <= 3 &&
                            ilder.map((ll, i) => {
                                const [x, y] = p(ll);
                                return (
                                    <motion.g
                                        key={i}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2 + i * 0.25 }}
                                    >
                                        <path
                                            d={`M${x} ${y + 18} C${x - 22} ${y} ${x - 8} ${y - 18} ${x} ${y - 34} C${x + 8} ${y - 18} ${x + 22} ${y} ${x} ${y + 18} Z`}
                                            fill="#f97316"
                                            stroke="#9a3412"
                                            strokeWidth={2}
                                        />
                                    </motion.g>
                                );
                            })}
                        <text
                            x={nx}
                            y={ny}
                            textAnchor="middle"
                            fontSize={52}
                            fontWeight={900}
                            fill="#7c2d12"
                            stroke="#ffffff"
                            strokeWidth={9}
                            paintOrder="stroke"
                        >
                            {beat >= 4 ? 'Norge' : 'Norden'}
                        </text>
                        {beat >= 3 && (
                            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                <text
                                    x={ex}
                                    y={ey}
                                    textAnchor="middle"
                                    fontSize={50}
                                    fontWeight={900}
                                    fill={FARGE.kristen}
                                    stroke="#ffffff"
                                    strokeWidth={9}
                                    paintOrder="stroke"
                                >
                                    Jul 25. desember
                                </text>
                            </motion.g>
                        )}
                    </>
                )}
                {modus === 'jerusalem' && beat >= 1 && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <circle
                            cx={jx}
                            cy={jy}
                            r={16}
                            fill={FARGE.jodisk}
                            stroke="#ffffff"
                            strokeWidth={5}
                        />
                        <text
                            x={jx + 30}
                            y={jy - 24}
                            textAnchor="start"
                            fontSize={50}
                            fontWeight={900}
                            fill="#1e3a8a"
                            stroke="#ffffff"
                            strokeWidth={9}
                            paintOrder="stroke"
                        >
                            Jerusalem
                        </text>
                    </motion.g>
                )}
            </svg>
            <div className="absolute right-[2.5%] bottom-[3%] rounded-lg bg-white/85 px-3 py-1 text-base font-bold text-slate-600">
                Dagens grenser, omtrentlig
            </div>
            {modus === 'jul' ? <JulKort beat={beat} /> : <JerusalemKort beat={beat} />}
            {modus === 'jerusalem' && (
                <Oversiktskart
                    utsnitt={utsnitt}
                    omrade={[
                        [-12, 20],
                        [50, 64],
                    ]}
                    etikett="Midtøsten"
                    plassering="nede-venstre"
                />
            )}
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
