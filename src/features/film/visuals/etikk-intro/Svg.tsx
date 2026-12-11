import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { FONT } from './felles';

/** Byggeklosser for 2D-visualene i «Hva er etikk?». Flaten er 1600x900. */

export function SvgFlate({
    children,
    bakgrunn = '#f5efe4',
}: {
    children: ReactNode;
    bakgrunn?: string;
}) {
    return (
        <div className="absolute inset-0" style={{ background: bakgrunn }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {children}
            </svg>
        </div>
    );
}

/** Viser innholdet bare når `vis` er sann, og toner det inn. */
export function Vis({
    vis,
    children,
    forsinkelse = 0,
}: {
    vis: boolean;
    children: ReactNode;
    forsinkelse?: number;
}) {
    if (!vis) return null;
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

/** Et kort med tekst, midtstilt i (x, y). Bredden måles ut fra teksten. */
export function Kort({
    x,
    y,
    tekst,
    str = 34,
    farge = '#ffffff',
    kant = '#cbd5e1',
    tekstFarge = '#0f172a',
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    farge?: string;
    kant?: string;
    tekstFarge?: string;
}) {
    const b = tekst.length * str * 0.62 + str * 1.4;
    const h = str * 1.9;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={h / 2.6}
                fill={farge}
                stroke={kant}
                strokeWidth={4}
            />
            <text
                x={x}
                y={y + str * 0.36}
                textAnchor="middle"
                fontSize={str}
                fontWeight={800}
                fill={tekstFarge}
                style={FONT}
            >
                {tekst}
            </text>
        </g>
    );
}

/** Overskrift øverst på flaten. */
export function Overskrift({ tekst }: { tekst: string }) {
    const b = tekst.length * 50 * 0.62 + 90;
    return (
        <g>
            <rect
                x={800 - b / 2}
                y={24}
                width={b}
                height={92}
                rx={26}
                fill="#ffffff"
                opacity={0.95}
            />
            <motion.text
                key={tekst}
                x={800}
                y={86}
                textAnchor="middle"
                fontSize={50}
                fontWeight={800}
                fill="#0f172a"
                style={FONT}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                {tekst}
            </motion.text>
        </g>
    );
}

/** En enkel menneskefigur med føttene i (x, y). */
export function Person({
    x,
    y,
    farge = '#334155',
    skala = 1,
    boyd = false,
}: {
    x: number;
    y: number;
    farge?: string;
    skala?: number;
    /** Litt foroverbøyd, som en eldre person. */
    boyd?: boolean;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <circle cx={boyd ? 10 : 0} cy={-150} r={30} fill="#e0b98a" />
            <path
                d={
                    boyd
                        ? 'M -36 -110 Q 10 -128 40 -108 L 44 0 L -44 0 Z'
                        : 'M -40 -112 Q 0 -126 40 -112 L 48 0 L -48 0 Z'
                }
                fill={farge}
            />
        </g>
    );
}
