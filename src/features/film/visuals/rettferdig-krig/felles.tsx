import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/** Felles byggeklosser for 2D-visualene i filmen om rettferdig krig. */

const FONT = { fontFamily: 'Outfit, Inter, sans-serif' };

/** SVG-flate i 16:9 som 2D-visualene tegner på. */
export function Flate({
    children,
    bakgrunn = '#f6f1e6',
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

/** Synlig fra en beat. Returnerer ingenting når innholdet er skjult (guiden §3c punkt 53). */
export function Vis({ vis, children }: { vis: boolean; children: ReactNode }) {
    return (
        <AnimatePresence>
            {vis && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {children}
                </motion.g>
            )}
        </AnimatePresence>
    );
}

/** Bredden et kort trenger for en tekst. */
function bredde(tekst: string, str: number, luft = 60) {
    return Math.round(tekst.length * str * 0.6 + luft);
}

/** Avrundet kort med én linje tekst, sentrert i (x, y). Bredden følger teksten. */
export function Kort({
    x,
    y,
    tekst,
    str = 34,
    farge = '#ffffff',
    tekstFarge = '#0f172a',
    kant = '#cbd5e1',
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    farge?: string;
    tekstFarge?: string;
    kant?: string;
}) {
    const b = bredde(tekst, str);
    const h = str * 1.9;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={h / 3}
                fill={farge}
                stroke={kant}
                strokeWidth={3}
            />
            <text
                x={x}
                y={y + str * 0.35}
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

/** Tekst uten kort. Animerer bare opacity (guiden §3c punkt 10). */
export function Tekst({
    x,
    y,
    children,
    str = 36,
    farge = '#0f172a',
    vekt = 800,
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    vekt?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={vekt}
            fill={farge}
            style={FONT}
        >
            {children}
        </text>
    );
}

/** Overskrift øverst i midten, på en lys plate. */
export function Overskrift({ tekst }: { tekst: string }) {
    const b = Math.max(500, bredde(tekst, 46, 90));
    return (
        <g>
            <rect
                x={800 - b / 2}
                y={24}
                width={b}
                height={88}
                rx={26}
                fill="#ffffff"
                opacity={0.94}
            />
            <motion.text
                key={tekst}
                x={800}
                y={84}
                textAnchor="middle"
                fontSize={46}
                fontWeight={800}
                fill="#0f172a"
                style={FONT}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                {tekst}
            </motion.text>
        </g>
    );
}

/** En enkel menneskefigur med føttene i (x, y). */
export function Figur({
    x,
    y,
    farge = '#334155',
    skala = 1,
    hud = '#e0b98a',
}: {
    x: number;
    y: number;
    farge?: string;
    skala?: number;
    hud?: string;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <circle cx={0} cy={-118} r={26} fill={hud} />
            <path d="M -36 -88 Q 0 -100 36 -88 L 44 0 L -44 0 Z" fill={farge} />
        </g>
    );
}

/** Rett pil fra (x1, y1) til (x2, y2). */
export function Pil({
    x1,
    y1,
    x2,
    y2,
    farge = '#334155',
    tykk = 8,
}: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    farge?: string;
    tykk?: number;
}) {
    const v = Math.atan2(y2 - y1, x2 - x1);
    const s = tykk * 3;
    const a = `${x2 - Math.cos(v - 0.45) * s},${y2 - Math.sin(v - 0.45) * s}`;
    const b = `${x2 - Math.cos(v + 0.45) * s},${y2 - Math.sin(v + 0.45) * s}`;
    return (
        <g>
            <line
                x1={x1}
                y1={y1}
                x2={x2 - Math.cos(v) * s * 0.6}
                y2={y2 - Math.sin(v) * s * 0.6}
                stroke={farge}
                strokeWidth={tykk}
                strokeLinecap="round"
            />
            <polygon points={`${x2},${y2} ${a} ${b}`} fill={farge} />
        </g>
    );
}

/** Rødt kryss med sentrum i (x, y). */
export function Kryss({ x, y, r = 30 }: { x: number; y: number; r?: number }) {
    return (
        <g stroke="#dc2626" strokeWidth={r / 3} strokeLinecap="round">
            <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
            <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
        </g>
    );
}

/** Grønn hake med sentrum i (x, y). */
export function Hake({ x, y, r = 30 }: { x: number; y: number; r?: number }) {
    return (
        <path
            d={`M ${x - r} ${y} L ${x - r / 3} ${y + r * 0.7} L ${x + r} ${y - r * 0.7}`}
            fill="none"
            stroke="#16a34a"
            strokeWidth={r / 3}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    );
}
