import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/** Små byggeklosser for Thrane-filmens 2D-visualer (SVG-flate 1600x900). */

/** Tekst med hvit kant, så den leses over alt. */
export function Tekst({
    x,
    y,
    children,
    str = 38,
    farge = '#0f172a',
    anker = 'middle',
    vekt = 800,
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    vekt?: number;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={vekt}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={str / 5}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

/** Et hvitt kort med tekstlinjer. (x, y) er midten av overkanten. Bredden følger teksten. */
export function Kort({
    x,
    y,
    linjer,
    str = 38,
    kant = '#1e3a8a',
    fyll = '#ffffff',
    tekstfarge = '#0f172a',
    forsinkelse = 0,
}: {
    x: number;
    y: number;
    linjer: string[];
    str?: number;
    kant?: string;
    fyll?: string;
    tekstfarge?: string;
    forsinkelse?: number;
}) {
    const lengst = Math.max(...linjer.map((l) => l.length));
    const b = lengst * str * 0.62 + 60;
    const h = linjer.length * str * 1.3 + 34;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            <rect
                x={x - b / 2}
                y={y}
                width={b}
                height={h}
                rx={20}
                fill={fyll}
                stroke={kant}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={`${i}-${l}`}
                    x={x}
                    y={y + 17 + str * 1.05 + i * str * 1.3}
                    textAnchor="middle"
                    fontSize={str}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={tekstfarge}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

/** Rødt kryss i en sirkel. */
export function Kryss({ x, y, r = 30 }: { x: number; y: number; r?: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={r} fill="#dc2626" />
            <path
                d={`M ${-r * 0.45} ${-r * 0.45} L ${r * 0.45} ${r * 0.45} M ${r * 0.45} ${-r * 0.45} L ${-r * 0.45} ${r * 0.45}`}
                stroke="#fff"
                strokeWidth={r * 0.22}
                strokeLinecap="round"
            />
        </g>
    );
}

/** Grønn hake i en sirkel. */
export function Hake({ x, y, r = 30 }: { x: number; y: number; r?: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={r} fill="#0d9488" />
            <path
                d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.35} L ${r * 0.5} ${-r * 0.4}`}
                fill="none"
                stroke="#fff"
                strokeWidth={r * 0.22}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </g>
    );
}

/** En enkel person. (x, y) er føttene. Skjørt gir en kvinne, hatt en mann med hatt. */
export function Figur({
    x,
    y,
    farge = '#6b6359',
    skala = 1,
    hatt = '#2a2622',
    skjort = false,
    krage = false,
}: {
    x: number;
    y: number;
    farge?: string;
    skala?: number;
    hatt?: string | null;
    skjort?: boolean;
    krage?: boolean;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            {skjort ? (
                <path d="M -36 0 L -18 -64 Q 0 -74 18 -64 L 36 0 Z" fill={farge} />
            ) : (
                <path d="M -26 0 L -20 -62 Q 0 -74 20 -62 L 26 0 Z" fill={farge} />
            )}
            {krage && <path d="M -10 -66 L 0 -52 L 10 -66 Z" fill="#ffffff" />}
            <circle cx={0} cy={-88} r={20} fill="#e5b996" />
            {hatt && !skjort && <rect x={-18} y={-112} width={36} height={12} rx={4} fill={hatt} />}
            {skjort && <path d="M -22 -92 Q 0 -122 22 -92 Q 0 -102 -22 -92 Z" fill="#7c2d12" />}
        </g>
    );
}

/** Overskriften øverst i bildet. Bytter med en kort overgang. */
export function Overskrift({ tekst }: { tekst: string }) {
    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={tekst}
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute inset-x-0 top-[5%] flex justify-center pointer-events-none"
            >
                <div
                    className="px-5 py-2 rounded-2xl text-slate-900 font-display font-bold text-3xl shadow-xl whitespace-nowrap"
                    style={{ background: 'rgba(255,255,255,0.96)' }}
                >
                    {tekst}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

/** Viser innholdet bare når `nar` er sann, med en myk inntoning. */
export function Vis({
    nar,
    children,
    forsinkelse = 0,
}: {
    nar: boolean;
    children: ReactNode;
    forsinkelse?: number;
}) {
    if (!nar) return null;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            {children}
        </motion.g>
    );
}
