import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

/** Hvitt kort nederst i bildet, over 3D-scenene. */
export function Kort({
    children,
    under,
    side = 'venstre',
    kant = '#2450a4',
    forsinkelse = 0.3,
}: {
    children: ReactNode;
    under?: ReactNode;
    side?: 'venstre' | 'hoyre' | 'midt';
    kant?: string;
    forsinkelse?: number;
}) {
    return (
        <div
            className="absolute inset-x-0 flex pointer-events-none"
            style={{
                bottom: '6%',
                padding: '0 4%',
                justifyContent:
                    side === 'venstre' ? 'flex-start' : side === 'hoyre' ? 'flex-end' : 'center',
            }}
        >
            <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: forsinkelse }}
                className="rounded-2xl shadow-xl"
                style={{
                    background: 'rgba(255,255,255,0.96)',
                    borderLeft: `10px solid ${kant}`,
                    padding: '14px 24px',
                    maxWidth: 560,
                }}
            >
                <div className="text-3xl font-black text-slate-900">{children}</div>
                {under && <div className="text-2xl font-semibold text-slate-700">{under}</div>}
            </motion.div>
        </div>
    );
}

/** SVG-kort på 1600x900-flaten, sentrert på x og y. Bredden følger den lengste linja. */
export function SvgKort({
    x,
    y,
    linjer,
    kant = '#2450a4',
    fs = 38,
    bredde,
    forsinkelse = 0.2,
    fyll = '#ffffff',
    tekst = '#0f172a',
}: {
    x: number;
    y: number;
    linjer: string[];
    kant?: string;
    fs?: number;
    bredde?: number;
    forsinkelse?: number;
    fyll?: string;
    tekst?: string;
}) {
    const b = bredde ?? Math.max(...linjer.map((l) => l.length)) * fs * 0.6 + 56;
    const h = linjer.length * fs * 1.25 + 34;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={18}
                fill={fyll}
                stroke={kant}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x}
                    y={y - h / 2 + 17 + fs * 1.25 * i + fs * 0.95}
                    textAnchor="middle"
                    fontSize={fs}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? tekst : '#334155'}
                    fontFamily="Inter, sans-serif"
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}
