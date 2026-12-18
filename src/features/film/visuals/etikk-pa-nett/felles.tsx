import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { B, FONT, H, bredde } from './verktoy';

/** Felles byggeklosser for 2D-visualene i filmen om etikk på nett. */

/** SVG-flate i 16:9 som alle 2D-visualene tegner på. */
export function Flate({
    children,
    bakgrunn = '#eef2f7',
}: {
    children: ReactNode;
    bakgrunn?: string;
}) {
    return (
        <div className="absolute inset-0" style={{ background: bakgrunn }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {children}
            </svg>
        </div>
    );
}

/** Synlig fra en beat. Returnerer null når den er skjult (guiden §3c punkt 53). */
export function Vis({
    vis,
    children,
    varighet = 0.5,
}: {
    vis: boolean;
    children: ReactNode;
    varighet?: number;
}) {
    if (!vis) return null;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: varighet }}
        >
            {children}
        </motion.g>
    );
}

/** Avrundet kort med én linje tekst, sentrert i (x, y). Bredden følger teksten. */
export function Kort({
    x,
    y,
    tekst,
    str = 36,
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
    const h = str * 2;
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

/** Overskrift øverst i midten på en hvit plate. Bytter tekst med en myk overgang. */
export function Overskrift({ tekst }: { tekst: string }) {
    const b = Math.max(700, bredde(tekst, 50, 100));
    return (
        <g>
            <rect
                x={B / 2 - b / 2}
                y={28}
                width={b}
                height={90}
                rx={24}
                fill="#ffffff"
                opacity={0.94}
            />
            <motion.text
                key={tekst}
                x={B / 2}
                y={89}
                textAnchor="middle"
                fontSize={50}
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

/** Rødt kryss (i stedet for strek over tekst, guiden §3c punkt 35). */
export function Kryss({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
    return (
        <g stroke="#dc2626" strokeWidth={r / 3} strokeLinecap="round">
            <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
            <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
        </g>
    );
}

/** Grønn hake. */
export function Hake({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
    return (
        <path
            d={`M ${x - r} ${y} L ${x - r * 0.25} ${y + r * 0.75} L ${x + r} ${y - r * 0.8}`}
            stroke="#16a34a"
            strokeWidth={r / 3}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
        />
    );
}

export type Humor = 'glad' | 'lei' | 'noytral' | 'sint';

/** En enkel menneskefigur med føttene i (x, y), med ansikt. */
export function Figur({
    x,
    y,
    farge = '#334155',
    skala = 1,
    humor = 'noytral',
}: {
    x: number;
    y: number;
    farge?: string;
    skala?: number;
    humor?: Humor;
}) {
    const munn =
        humor === 'glad'
            ? 'M -12 -110 Q 0 -98 12 -110'
            : humor === 'lei' || humor === 'sint'
              ? 'M -12 -102 Q 0 -114 12 -102'
              : 'M -11 -106 L 11 -106';
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path d="M -36 -88 Q 0 -100 36 -88 L 44 0 L -44 0 Z" fill={farge} />
            <circle cx={0} cy={-124} r={28} fill="#e0b98a" />
            <circle cx={-10} cy={-128} r={3.5} fill="#1e293b" />
            <circle cx={10} cy={-128} r={3.5} fill="#1e293b" />
            {humor === 'sint' && (
                <path
                    d="M -17 -138 L -5 -134 M 17 -138 L 5 -134"
                    stroke="#1e293b"
                    strokeWidth={3}
                    strokeLinecap="round"
                />
            )}
            <path d={munn} stroke="#1e293b" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </g>
    );
}

/** En mobil, sentrert i (x, y). Innholdet tegnes i en flate på 160 x 280 rundt (0, 0). */
export function Mobil({
    x,
    y,
    skala = 1,
    children,
    skjerm = '#f8fafc',
}: {
    x: number;
    y: number;
    skala?: number;
    children?: ReactNode;
    skjerm?: string;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <rect x={-92} y={-160} width={184} height={320} rx={28} fill="#0f172a" />
            <rect x={-80} y={-140} width={160} height={280} rx={12} fill={skjerm} />
            {children}
        </g>
    );
}
