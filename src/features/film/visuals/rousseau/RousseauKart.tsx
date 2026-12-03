import { memo, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath, type GeoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { B, H } from './felles2d';

/**
 * Kart over Europa. «vandring»: Rousseau fra Genève, omstreifer i Frankrike og Italia, Paris
 * i 1742. «arven»: revolusjonen i Paris i 1789 og notabelmøtet på Eidsvoll i 1814. Ingen piler
 * mellom stedene: artikkelen sier ikke hvilken vei han gikk, eller hvordan tanken kom til Norge.
 */

type Modus = 'vandring' | 'arven';
type LngLat = [number, number];

const LAND = '#f5efe0';
const HAV = '#cfe3ef';
const TINT = '#fde68a';
const ROD = '#b91c1c';
const BLAA = '#1d4ed8';

const FRANKRIKE = '250';
const ITALIA = '380';
const NORGE = '578';

const GENEVE: LngLat = [6.14, 46.2];
const PARIS: LngLat = [2.35, 48.86];
const EIDSVOLL: LngLat = [11.26, 60.33];

interface Kort {
    tekst: string;
    farge?: string;
}

const KORT: Record<Modus, Kort[][]> = {
    vandring: [
        [{ tekst: 'Europa, 1700-tallet' }, { tekst: 'En ung mann på landeveien', farge: BLAA }],
        [
            { tekst: 'Genève, 1712' },
            { tekst: 'Rousseau blir født', farge: BLAA },
            { tekst: 'Selvstendig bystat', farge: BLAA },
        ],
        [
            { tekst: 'Ni dager gammel' },
            { tekst: 'Moren dør', farge: ROD },
            { tekst: 'Skolegang hulter til bulter hjemme hos faren', farge: BLAA },
        ],
        [
            { tekst: 'Som 16-åring' },
            { tekst: 'Rømmer fra Sveits', farge: BLAA },
            { tekst: 'Omstreifer i Frankrike og Italia i mange år', farge: BLAA },
        ],
        [{ tekst: 'Paris, 1742' }, { tekst: 'Rousseau kommer til byen', farge: BLAA }],
    ],
    arven: [
        [
            { tekst: '1778: Rousseau dør' },
            { tekst: 'Elleve år senere: revolusjonen i Frankrike', farge: ROD },
        ],
        [
            { tekst: 'Revolusjonen, 1789' },
            {
                tekst: 'Menneskerettighets\u00aderklæringen: All myndighet i samfunnet må komme fra folket',
                farge: ROD,
            },
        ],
        [
            { tekst: 'Senere' },
            { tekst: 'Samfunnskontrakten blir kalt revolusjonens katekisme', farge: ROD },
            { tekst: 'Katekisme: en lærebok i det man skal tro', farge: ROD },
        ],
        [
            { tekst: 'Norge, 1814' },
            {
                tekst: 'Christian Frederik mente han hadde arvet retten til å bli konge',
                farge: BLAA,
            },
        ],
        [
            { tekst: 'Notabelmøtet på Eidsvoll' },
            { tekst: 'Avviste arveretten: En konge må velges', farge: BLAA },
        ],
        [
            { tekst: 'Folkesuverenitet' },
            { tekst: 'En del av bakteppet for Grunnloven', farge: BLAA },
        ],
    ],
};

function landfarge(modus: Modus, beat: number, id: string): string {
    if (modus === 'vandring') {
        if ((id === FRANKRIKE || id === ITALIA) && beat === 3) return TINT;
        if (id === FRANKRIKE && beat === 4) return TINT;
    } else {
        if (id === FRANKRIKE && beat <= 2) return '#fecaca';
        if (id === NORGE && beat >= 3) return '#bfdbfe';
    }
    return LAND;
}

/** Hvor vandreren står i hver beat (beat 3: midt i Frankrike, på vei). */
function vandrer(beat: number): LngLat {
    if (beat <= 2) return [5.0, 45.6];
    if (beat === 3) return [4.2, 45.4];
    return [1.4, 47.7];
}

export function RousseauKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'vandring';
    const { geographies } = useFilmVerden();

    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [30, 30],
                    [1000, 870],
                ],
                {
                    type: 'MultiPoint',
                    coordinates:
                        modus === 'vandring'
                            ? [
                                  [-4.5, 40.5],
                                  [16.5, 51.5],
                              ]
                            : [
                                  [-4.5, 43],
                                  [22, 63.5],
                              ],
                } as never
            ),
        [modus]
    );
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
                <Land geographies={geographies} sti={sti} modus={modus} beat={beat} />

                {modus === 'vandring' && (
                    <>
                        {beat === 3 && (
                            <>
                                <Navn pos={p([2.2, 46.9])} tekst="FRANKRIKE" />
                                <Navn pos={p([12.6, 43.0])} tekst="ITALIA" />
                            </>
                        )}
                        {beat >= 1 && beat <= 2 && (
                            <By pos={p(GENEVE)} tekst="Genève" farge={BLAA} />
                        )}
                        {beat >= 4 && <By pos={p(PARIS)} tekst="Paris" farge={BLAA} />}
                        <Vandrer pos={p(vandrer(beat))} />
                    </>
                )}

                {modus === 'arven' && (
                    <>
                        {beat <= 2 && <By pos={p(PARIS)} tekst="Paris" farge={ROD} puls />}
                        {beat >= 5 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.6 }}
                            >
                                <rect
                                    x={p(EIDSVOLL)[0] + 50}
                                    y={p(EIDSVOLL)[1] - 40}
                                    width={70}
                                    height={90}
                                    rx={8}
                                    fill="#ffffff"
                                    stroke={BLAA}
                                    strokeWidth={5}
                                />
                                {[0, 1, 2, 3].map((n) => (
                                    <line
                                        key={n}
                                        x1={p(EIDSVOLL)[0] + 62}
                                        x2={p(EIDSVOLL)[0] + 108}
                                        y1={p(EIDSVOLL)[1] - 18 + n * 18}
                                        y2={p(EIDSVOLL)[1] - 18 + n * 18}
                                        stroke={BLAA}
                                        strokeWidth={4}
                                    />
                                ))}
                                <text
                                    x={p(EIDSVOLL)[0] + 85}
                                    y={p(EIDSVOLL)[1] + 95}
                                    textAnchor="middle"
                                    fontSize={34}
                                    fontWeight={900}
                                    fill={BLAA}
                                    stroke="#ffffff"
                                    strokeWidth={8}
                                    paintOrder="stroke"
                                >
                                    Grunnloven
                                </text>
                            </motion.g>
                        )}
                        {beat >= 3 && (
                            <By pos={p(EIDSVOLL)} tekst="Eidsvoll" farge={BLAA} puls={beat === 4} />
                        )}
                        {beat <= 2 && <Navn pos={p([2.4, 46.4])} tekst="FRANKRIKE" />}
                        {beat >= 3 && <Navn pos={p([8.6, 62.3])} tekst="NORGE" />}
                    </>
                )}
            </svg>

            <div className="absolute right-[3%] top-0 bottom-0 w-[34%] flex flex-col justify-center gap-4">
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

const Land = memo(function Land({
    geographies,
    sti,
    modus,
    beat,
}: {
    geographies: unknown[];
    sti: GeoPath;
    modus: Modus;
    beat: number;
}) {
    return (
        <>
            {geographies.map((g, i) => {
                const id = String((g as { id?: unknown }).id ?? '');
                return (
                    <motion.path
                        key={i}
                        d={sti(g as never) ?? ''}
                        initial={false}
                        animate={{ fill: landfarge(modus, beat, id) }}
                        transition={{ duration: 1 }}
                        stroke="#b9ad92"
                        strokeWidth={1.5}
                    />
                );
            })}
        </>
    );
});

function Navn({ pos, tekst }: { pos: [number, number]; tekst: string }) {
    return (
        <text
            x={pos[0]}
            y={pos[1]}
            textAnchor="middle"
            fontSize={36}
            fontWeight={900}
            letterSpacing={6}
            fill="#57534e"
            opacity={0.75}
        >
            {tekst}
        </text>
    );
}

function By({
    pos,
    tekst,
    farge,
    puls = false,
}: {
    pos: [number, number];
    tekst: string;
    farge: string;
    puls?: boolean;
}) {
    return (
        <motion.g
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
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
                y={pos[1] - 30}
                textAnchor="middle"
                fontSize={36}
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

/** En liten vandrer med stav, som går dit beaten sier. */
function Vandrer({ pos }: { pos: [number, number] }) {
    return (
        <motion.g
            initial={false}
            animate={{ x: pos[0], y: pos[1] }}
            transition={{ duration: 1.6, ease: 'easeInOut' }}
        >
            <ellipse cx={0} cy={4} rx={26} ry={8} fill="#000000" opacity={0.18} />
            <rect x={-9} y={-44} width={18} height={40} rx={8} fill="#7c2d12" />
            <circle cx={0} cy={-56} r={11} fill="#e8c39e" stroke="#7c2d12" strokeWidth={2} />
            <line
                x1={16}
                y1={-60}
                x2={22}
                y2={4}
                stroke="#57534e"
                strokeWidth={5}
                strokeLinecap="round"
            />
            <rect x={-22} y={-40} width={14} height={18} rx={4} fill="#a16207" />
        </motion.g>
    );
}
