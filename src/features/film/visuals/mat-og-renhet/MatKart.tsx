import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { geoMercator, geoPath } from 'd3-geo';
import { useFilmVerden } from '../../kart/useFilmVerden';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Kart over India og de indiske tradisjonene: ahimsa, tradisjonene som har tanken, og kua
 * som er fredet i de fleste delstatene. Ingen piler: artikkelen sier ikke hvordan tanken
 * flyttet seg, bare hvor den finnes.
 */

type Modus = 'india';
type LL = [number, number];

const B = 1600;
const H = 900;
const INDIA = 356;

const RAMME: [LL, LL] = [
    [52, 4],
    [112, 37],
];

const TEKST: Record<Modus, string[]> = {
    india: [
        'De indiske tradisjonene',
        'Ahimsa',
        'Ahimsa finnes i',
        'Hinduer og kjøtt',
        'Kua i India',
    ],
};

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

const VENSTRE: CSSProperties = { left: '4%', top: '24%', maxWidth: '36%' };

function Kortene({ beat }: { beat: number }) {
    return (
        <AnimatePresence mode="wait">
            {beat === 0 && (
                <Kort key="k0" plass={VENSTRE}>
                    <div className="text-2xl font-bold text-slate-500">Spørsmålet er ikke:</div>
                    <div className="text-3xl font-black text-slate-800">hvilket dyr?</div>
                    <div className="text-2xl font-bold text-slate-500 mt-2">men:</div>
                    <div className="text-3xl font-black" style={{ color: FARGE.hindu }}>
                        måtte noe lide?
                    </div>
                </Kort>
            )}
            {beat === 1 && (
                <Kort key="k1" plass={VENSTRE}>
                    <div className="text-5xl font-black" style={{ color: FARGE.hindu }}>
                        Ahimsa
                    </div>
                    <div className="text-3xl font-black text-slate-800 mt-1">= å ikke skade</div>
                    <div className="text-2xl font-bold text-slate-500 mt-3">
                        over 2500 år gammel tanke
                    </div>
                </Kort>
            )}
            {beat === 2 && (
                <Kort key="k2" plass={VENSTRE}>
                    {[
                        { t: 'Buddhismen', f: FARGE.buddhist },
                        { t: 'Jainismen', f: '#0f766e' },
                        { t: 'Hinduismen', f: FARGE.hindu },
                    ].map((r) => (
                        <div key={r.t} className="text-3xl font-black py-1" style={{ color: r.f }}>
                            {r.t}
                        </div>
                    ))}
                    <div className="text-2xl font-bold text-slate-500 mt-1">
                        i tekstene som heter upanishadene
                    </div>
                </Kort>
            )}
            {beat === 3 && (
                <Kort key="k3" plass={VENSTRE}>
                    <div className="text-2xl font-bold text-slate-500">
                        Vanligste måten å følge ahimsa:
                    </div>
                    <div className="text-3xl font-black" style={{ color: FARGE.hindu }}>
                        ikke spise kjøtt
                    </div>
                    <div className="text-2xl font-bold text-slate-500 mt-3">Men:</div>
                    <div className="text-3xl font-black text-slate-800">
                        langt fra alle hinduer er vegetarianere
                    </div>
                </Kort>
            )}
            {beat >= 4 && (
                <Kort key="k4" plass={VENSTRE}>
                    <div className="text-2xl font-bold text-slate-500">I de fleste delstatene:</div>
                    <div className="text-3xl font-black" style={{ color: FARGE.hindu }}>
                        forbudt å slakte kua
                    </div>
                </Kort>
            )}
        </AnimatePresence>
    );
}

/** En enkel ku sett fra siden, tegnet rundt (x, y). */
function KuIkon({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={78} fill="#ffffff" stroke={FARGE.hindu} strokeWidth={6} />
            {[-30, -14, 14, 30].map((dx) => (
                <rect key={dx} x={dx - 5} y={6} width={10} height={30} rx={4} fill="#78716c" />
            ))}
            <ellipse cx={-4} cy={0} rx={44} ry={22} fill="#a8a29e" />
            <ellipse cx={-14} cy={-4} rx={12} ry={9} fill="#ffffff" />
            <ellipse cx={46} cy={-14} rx={16} ry={14} fill="#a8a29e" />
            <path
                d="M 40 -26 q -4 -10 -12 -10 M 52 -26 q 4 -10 12 -10"
                stroke="#f5f5f4"
                strokeWidth={4}
                fill="none"
            />
        </g>
    );
}

export function MatKart({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'india';
    const { geographies } = useFilmVerden();
    const projeksjon = useMemo(
        () =>
            geoMercator().fitExtent(
                [
                    [40, 140],
                    [B - 40, H - 20],
                ],
                { type: 'MultiPoint', coordinates: RAMME } as never
            ),
        []
    );
    const sti = useMemo(() => geoPath(projeksjon), [projeksjon]);
    const [ix, iy] = projeksjon([78.5, 22.5]) as [number, number];
    const liste = TEKST[modus];
    const tekst = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#bfdbfe' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {geographies.map((g, i) => {
                    const india = Number(g.id) === INDIA;
                    return (
                        <path
                            key={`${g.id ?? 'x'}-${i}`}
                            d={sti(g as never) ?? undefined}
                            fill={india ? '#fbcfe8' : '#f5f0e6'}
                            stroke={india ? FARGE.hindu : '#a8a29e'}
                            strokeWidth={india ? 3 : 1}
                        />
                    );
                })}
                <text
                    x={ix + 60}
                    y={iy - 60}
                    textAnchor="middle"
                    fontSize={52}
                    fontWeight={900}
                    fill={FARGE.hindu}
                    stroke="#ffffff"
                    strokeWidth={8}
                    paintOrder="stroke"
                >
                    India
                </text>
                {beat >= 4 && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                    >
                        <KuIkon x={ix + 40} y={iy + 110} />
                    </motion.g>
                )}
            </svg>
            <Kortene beat={beat} />
            <Brikke tekst={tekst} nokkel={`${modus}-${beat}`} />
        </div>
    );
}
