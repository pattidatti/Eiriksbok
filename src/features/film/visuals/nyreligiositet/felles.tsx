import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/** Overskrift øverst i midten som bytter med beaten. */
export function NyOverskrift({ tekst, mork = false }: { tekst: string; mork?: boolean }) {
    return (
        <div className="absolute inset-x-0 top-[4%] flex justify-center pointer-events-none">
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="px-6 py-3 rounded-2xl shadow-xl text-3xl font-black text-center"
                    style={{
                        maxWidth: '80%',
                        background: mork ? 'rgba(15,23,42,0.88)' : 'rgba(255,255,255,0.96)',
                        color: mork ? '#ffffff' : '#0f172a',
                    }}
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/** Viser innholdet fra en beat, med en myk inntoning. Skjult innhold rendres ikke. */
export function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            {children}
        </motion.g>
    );
}

/** SVG-kort: avrundet boks med én eller flere linjer tekst. Bredden regnes ut fra teksten. */
export function Kort({
    x,
    y,
    linjer,
    str = 38,
    fet = true,
    farge = '#ffffff',
    kant = '#334155',
    tekst = '#0f172a',
    anker = 'middle',
    dempet = false,
}: {
    x: number;
    y: number;
    linjer: string[];
    str?: number;
    fet?: boolean;
    farge?: string;
    kant?: string;
    tekst?: string;
    anker?: 'start' | 'middle';
    dempet?: boolean;
}) {
    const liten = Math.round(str * 0.82);
    const strFor = (i: number) => (i === 0 ? str : liten);
    const w =
        Math.max(...linjer.map((l, i) => l.length * strFor(i) * (fet && i === 0 ? 0.62 : 0.56))) +
        str * 1.2;
    const yFor = (i: number) => y + str * 1.05 + (i === 0 ? 0 : str * 0.25 + i * liten * 1.25);
    const h = yFor(linjer.length - 1) - y + str * 0.55;
    const x0 = anker === 'middle' ? x - w / 2 : x;
    return (
        <g opacity={dempet ? 0.35 : 1}>
            <rect
                x={x0}
                y={y}
                width={w}
                height={h}
                rx={18}
                fill={farge}
                stroke={kant}
                strokeWidth={4}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={anker === 'middle' ? x : x0 + str * 0.6}
                    y={yFor(i)}
                    textAnchor={anker}
                    fontSize={strFor(i)}
                    fontWeight={fet && i === 0 ? 800 : 600}
                    fill={tekst}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}
