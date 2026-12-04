import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { MORK } from './farger';

/** Felles 2D-deler i Fosen-filmen, tegnet på en SVG-flate på 1600x900. */

/** Et kort med én eller flere linjer tekst. Bredden regnes ut fra den lengste linja. */
export function Kort({
    x,
    y,
    linjer,
    farge,
    fs = 36,
    midt = false,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge: string;
    fs?: number;
    /** x er midten av kortet, ikke venstre kant. */
    midt?: boolean;
}) {
    const lengst = Math.max(...linjer.map((l) => l.length));
    const bredde = Math.round(lengst * fs * 0.62 + 64);
    const hoyde = Math.round(linjer.length * fs * 1.25 + 36);
    const venstre = midt ? x - bredde / 2 : x;
    return (
        <g>
            <rect
                x={venstre}
                y={y}
                width={bredde}
                height={hoyde}
                rx={18}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <text fontSize={fs} fontWeight={800} fill={MORK}>
                {linjer.map((l, i) => (
                    <tspan key={i} x={venstre + 32} y={y + 18 + fs * 0.95 + i * fs * 1.25}>
                        {l}
                    </tspan>
                ))}
            </text>
        </g>
    );
}

/** Tona inn med en liten forsinkelse. Returnerer null når den ikke vises. */
export function Vis({
    nar,
    children,
    forsinkelse = 0.3,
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
            transition={{ duration: 0.5, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** Overskriften øverst i bildet. */
export function Tittel({ tekst }: { tekst: string }) {
    const fs = 46;
    const bredde = Math.round(tekst.length * fs * 0.6 + 80);
    return (
        <AnimatePresence mode="wait">
            <motion.g
                key={tekst}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
            >
                <rect
                    x={800 - bredde / 2}
                    y={30}
                    width={bredde}
                    height={84}
                    rx={22}
                    fill="#ffffff"
                    stroke="#cbd5e1"
                    strokeWidth={2}
                />
                <text x={800} y={87} textAnchor="middle" fontSize={fs} fontWeight={800} fill={MORK}>
                    {tekst}
                </text>
            </motion.g>
        </AnimatePresence>
    );
}

/** En enkel figur: hode og kropp. y er der føttene står. */
export function Person({
    x,
    y,
    farge,
    skala = 1,
    sitter = false,
}: {
    x: number;
    y: number;
    farge: string;
    skala?: number;
    sitter?: boolean;
}) {
    const h = sitter ? 0.62 : 1;
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path
                d={`M -30 0 L -30 ${-70 * h} Q -30 ${-100 * h} 0 ${-100 * h} Q 30 ${-100 * h} 30 ${-70 * h} L 30 0 Z`}
                fill={farge}
            />
            <rect x={-30} y={-22 * h} width={60} height={8} fill="#dc2626" />
            <rect x={-30} y={-14 * h} width={60} height={5} fill="#facc15" />
            <circle cx={0} cy={-100 * h - 26} r={23} fill="#e8c4a0" />
        </g>
    );
}

/** En liten vindturbin i 2D. Bladene snurrer med SMIL når `snurrer` er sant. */
export function Turbin({
    x,
    y,
    h = 160,
    snurrer = true,
    farge = '#f8fafc',
    kant = '#64748b',
}: {
    x: number;
    y: number;
    h?: number;
    snurrer?: boolean;
    farge?: string;
    kant?: string;
}) {
    const blad = h * 0.48;
    return (
        <g>
            <path
                d={`M ${x - h * 0.03} ${y} L ${x - h * 0.012} ${y - h} L ${x + h * 0.012} ${y - h} L ${x + h * 0.03} ${y} Z`}
                fill={farge}
                stroke={kant}
                strokeWidth={2}
            />
            <g transform={`translate(${x} ${y - h})`}>
                <g>
                    {[0, 120, 240].map((a) => (
                        <path
                            key={a}
                            transform={`rotate(${a})`}
                            d={`M 0 0 L ${-h * 0.03} ${-blad * 0.2} L 0 ${-blad} L ${h * 0.03} ${-blad * 0.2} Z`}
                            fill={farge}
                            stroke={kant}
                            strokeWidth={2}
                        />
                    ))}
                    {snurrer && (
                        <animateTransform
                            attributeName="transform"
                            type="rotate"
                            from="0"
                            to="360"
                            dur="4s"
                            repeatCount="indefinite"
                        />
                    )}
                </g>
                <circle r={h * 0.035} fill={kant} />
            </g>
        </g>
    );
}

/** En rein sett fra siden, i 2D. y er der beina står. */
export function Rein({
    x,
    y,
    skala = 1,
    farge = '#7c5a3a',
    speil = false,
}: {
    x: number;
    y: number;
    skala?: number;
    farge?: string;
    speil?: boolean;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${speil ? -skala : skala} ${skala})`}>
            <ellipse cx={0} cy={-62} rx={46} ry={22} fill={farge} />
            <ellipse cx={-6} cy={-50} rx={34} ry={10} fill="#e7dccb" />
            {[-30, -16, 18, 32].map((bx) => (
                <rect key={bx} x={bx - 4} y={-50} width={8} height={50} rx={3} fill={farge} />
            ))}
            <path d="M 36 -72 L 58 -100 L 70 -96 L 50 -64 Z" fill={farge} />
            <ellipse cx={70} cy={-98} rx={16} ry={9} fill={farge} />
            <path
                d="M 62 -106 L 54 -134 M 56 -124 L 44 -132 M 68 -106 L 74 -136 M 72 -126 L 84 -132"
                stroke="#5b4026"
                strokeWidth={5}
                strokeLinecap="round"
                fill="none"
            />
        </g>
    );
}
