import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

/** Felles SVG-biter for sosialiseringsfilmen (flate 1600x900). */

export const ORANSJE = '#f97316';

/** Et lite menneske: hode og kropp. (x, y) er føttene. */
export function Figur({
    x,
    y,
    h = 120,
    farge = '#475569',
    hud = '#e0ac69',
}: {
    x: number;
    y: number;
    h?: number;
    farge?: string;
    hud?: string;
}) {
    const r = h * 0.17;
    const b = h * 0.46;
    return (
        <g>
            <path
                d={`M ${x - b / 2} ${y} L ${x - b / 2} ${y - h * 0.48} Q ${x - b / 2} ${y - h * 0.68} ${x} ${y - h * 0.68} Q ${x + b / 2} ${y - h * 0.68} ${x + b / 2} ${y - h * 0.48} L ${x + b / 2} ${y} Z`}
                fill={farge}
            />
            <circle cx={x} cy={y - h * 0.68 - r * 1.15} r={r} fill={hud} />
        </g>
    );
}

/** Overskrift øverst i bildet. Bytter med en myk overgang. */
export function Overskrift({ tekst }: { tekst: string }) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: '4%' }}
        >
            <motion.div
                key={tekst}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="px-5 py-2 rounded-2xl shadow-xl font-display font-bold text-4xl text-center bg-white text-slate-900"
                style={{ maxWidth: '90%' }}
            >
                {tekst}
            </motion.div>
        </div>
    );
}

/** Et SVG-kort med en eller to linjer. Bredden regnes ut fra teksten. */
export function Kort({
    x,
    y,
    linjer,
    farge = '#ffffff',
    tekstfarge = '#0f172a',
    kant = '#cbd5e1',
    storrelse = 34,
    bredde,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge?: string;
    tekstfarge?: string;
    kant?: string;
    storrelse?: number;
    bredde?: number;
}) {
    const lengst = Math.max(...linjer.map((l) => l.length));
    const w = bredde ?? lengst * storrelse * 0.62 + 56;
    const h = linjer.length * storrelse * 1.3 + 30;
    return (
        <g>
            <rect
                x={x - w / 2}
                y={y - h / 2}
                width={w}
                height={h}
                rx={18}
                fill={farge}
                stroke={kant}
                strokeWidth={3}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y - h / 2 + 15 + storrelse * 1.3 * (i + 0.5) + storrelse * 0.35}
                    textAnchor="middle"
                    fontSize={storrelse}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={tekstfarge}
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

/** Vis innholdet fra en beat, med en myk inntoning. Returnerer null når det er skjult. */
export function Vis({
    nar,
    children,
    forsinkelse = 0.2,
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
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}
