import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

/** Små SVG-byggeklosser for Lofthus-filmens 2D-visualer (flate 1600x900). */

/** En enkel person: hode og kropp. (x, y) er føttene. */
export function Figur({
    x,
    y,
    farge = '#6b6359',
    skala = 1,
    hatt = '#2a2622',
}: {
    x: number;
    y: number;
    farge?: string;
    skala?: number;
    hatt?: string | null;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path d="M -26 0 L -20 -62 Q 0 -74 20 -62 L 26 0 Z" fill={farge} />
            <circle cx={0} cy={-88} r={20} fill="#e5b996" />
            {hatt && <rect x={-18} y={-112} width={36} height={12} rx={4} fill={hatt} />}
        </g>
    );
}

/** Tekst med hvit kant, så den leses over alt. */
export function Tekst({
    x,
    y,
    children,
    str = 36,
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

/** Et kort: en hvit rute med tekstlinjer. Bredden regnes ut fra den lengste linja. */
export function Kort({
    x,
    y,
    linjer,
    str = 34,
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
    const b = lengst * str * 0.62 + 56;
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
                strokeWidth={4}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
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

/** En krone. (x, y) er midten av bunnen. */
export function Krone({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <path
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M -40 0 L -46 -46 L -22 -22 L 0 -54 L 22 -22 L 46 -46 L 40 0 Z"
            fill="#eab308"
            stroke="#a16207"
            strokeWidth={4}
            strokeLinejoin="round"
        />
    );
}
