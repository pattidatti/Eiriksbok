import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { FONT, kortBredde } from './maal';

/** Felles byggeklosser for 2D-visualene i Nihilisme-filmen. Flaten er 1600x900. */

export function Flate({ children, bakgrunn = '#f4efe6' }: { children: ReactNode; bakgrunn?: string }) {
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

/** Overskrift øverst i midten, på en hvit plate. Bredden følger teksten. */
export function Overskrift({ tekst, mork = false }: { tekst: string; mork?: boolean }) {
    const b = Math.round(tekst.length * 50 * 0.6 + 90);
    return (
        <g>
            <rect
                x={800 - b / 2}
                y={26}
                width={b}
                height={92}
                rx={26}
                fill={mork ? '#0f172a' : '#ffffff'}
                opacity={0.94}
            />
            <motion.text
                key={tekst}
                x={800}
                y={88}
                textAnchor="middle"
                fontSize={50}
                fontWeight={800}
                fill={mork ? '#f8fafc' : '#0f172a'}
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

/** Avrundet kort med én linje tekst, sentrert i (x, y). */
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
    const b = kortBredde(tekst, str);
    const h = str * 2;
    return (
        <g>
            <rect x={x - b / 2} y={y - h / 2} width={b} height={h} rx={h / 3} fill={farge} stroke={kant} strokeWidth={3} />
            <text x={x} y={y + str * 0.35} textAnchor="middle" fontSize={str} fontWeight={800} fill={tekstFarge} style={FONT}>
                {tekst}
            </text>
        </g>
    );
}

/** Innhold som tones inn fra en beat. Skjult innhold tas helt bort (guiden §3c punkt 53). */
export function Vis({ vis, children, forsinkelse = 0 }: { vis: boolean; children: ReactNode; forsinkelse?: number }) {
    if (!vis) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: forsinkelse }}>
            {children}
        </motion.g>
    );
}

/** En enkel menneskefigur med føttene i (x, y). */
export function Figur({
    x,
    y,
    farge = '#334155',
    hud = '#e0b98a',
    skala = 1,
    sint = false,
}: {
    x: number;
    y: number;
    farge?: string;
    hud?: string;
    skala?: number;
    sint?: boolean;
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path d="M -40 -96 Q 0 -110 40 -96 L 48 0 L -48 0 Z" fill={farge} />
            <circle cx={0} cy={-132} r={32} fill={hud} />
            <circle cx={-11} cy={-136} r={4} fill="#1e293b" />
            <circle cx={11} cy={-136} r={4} fill="#1e293b" />
            {sint ? (
                <>
                    <path d="M -20 -150 L -5 -144" stroke="#1e293b" strokeWidth={4} strokeLinecap="round" />
                    <path d="M 20 -150 L 5 -144" stroke="#1e293b" strokeWidth={4} strokeLinecap="round" />
                    <path d="M -12 -116 Q 0 -124 12 -116" stroke="#1e293b" strokeWidth={4} fill="none" strokeLinecap="round" />
                </>
            ) : (
                <path d="M -12 -120 Q 0 -112 12 -120" stroke="#1e293b" strokeWidth={4} fill="none" strokeLinecap="round" />
            )}
        </g>
    );
}

/** Snakkeboble med en eller flere linjer. Halen peker ned mot (hx, hy). */
export function Boble({
    x,
    y,
    linjer,
    hx,
    hy,
    str = 38,
    farge = '#ffffff',
    tekstFarge = '#0f172a',
}: {
    x: number;
    y: number;
    linjer: string[];
    hx: number;
    hy: number;
    str?: number;
    farge?: string;
    tekstFarge?: string;
}) {
    const b = Math.max(...linjer.map((l) => kortBredde(l, str, 80)));
    const h = linjer.length * str * 1.3 + str * 1.2;
    const topp = y - h / 2;
    return (
        <g>
            <path
                d={`M ${x - 40} ${topp + h - 4} L ${hx} ${hy} L ${x + 30} ${topp + h - 4} Z`}
                fill={farge}
                stroke="#94a3b8"
                strokeWidth={3}
            />
            <rect x={x - b / 2} y={topp} width={b} height={h} rx={36} fill={farge} stroke="#94a3b8" strokeWidth={3} />
            <rect x={x - 46} y={topp + h - 8} width={82} height={10} fill={farge} />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={topp + str * 1.25 + i * str * 1.3}
                    textAnchor="middle"
                    fontSize={str}
                    fontWeight={700}
                    fill={tekstFarge}
                    style={FONT}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}
