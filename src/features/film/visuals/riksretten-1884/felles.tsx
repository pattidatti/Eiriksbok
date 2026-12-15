import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { FONT, kortBredde } from './maal';

/** Felles byggeklosser for 2D-visualene i Riksretten-filmen. Flaten er 1600x900. */

export function Flate({
    children,
    bakgrunn = '#f4efe6',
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

/** Overskrift øverst i midten, på en hvit plate. Bredden følger teksten. */
export function Overskrift({ tekst }: { tekst: string }) {
    const b = kortBredde(tekst, 48, 90);
    return (
        <g>
            <rect
                x={800 - b / 2}
                y={24}
                width={b}
                height={88}
                rx={26}
                fill="#ffffff"
                opacity={0.95}
            />
            <motion.text
                key={tekst}
                x={800}
                y={84}
                textAnchor="middle"
                fontSize={48}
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

/** Avrundet kort med én eller flere linjer, sentrert i (x, y). Første linje er fet. */
export function Kort({
    x,
    y,
    linjer,
    str = 36,
    farge = '#ffffff',
    tekstFarge = '#0f172a',
    kant = '#cbd5e1',
}: {
    x: number;
    y: number;
    linjer: string[];
    str?: number;
    farge?: string;
    tekstFarge?: string;
    kant?: string;
}) {
    const b = Math.max(...linjer.map((l) => kortBredde(l, str)));
    const linje = str * 1.3;
    const h = linjer.length * linje + str * 0.9;
    const topp = y - h / 2;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={topp}
                width={b}
                height={h}
                rx={22}
                fill={farge}
                stroke={kant}
                strokeWidth={4}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={topp + str * 0.45 + linje * i + str}
                    textAnchor="middle"
                    fontSize={i === 0 ? str : str * 0.92}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={tekstFarge}
                    style={FONT}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

/** Innhold som tones inn fra en beat. Skjult innhold tas helt bort (guiden §3c punkt 53). */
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

/** En enkel menneskefigur med føttene i (x, y). Krone for kongen, skjegg for embetsmenn. */
export function Figur({
    x,
    y,
    farge = '#334155',
    skala = 1,
    krone = false,
    hatt,
}: {
    x: number;
    y: number;
    farge?: string;
    skala?: number;
    krone?: boolean;
    /** Hodeplagg som viser yrket: dommer (parykk-lue), prest (krage), offiser (lue). */
    hatt?: 'dommer' | 'prest' | 'offiser' | 'jurist';
}) {
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path d="M -40 -96 Q 0 -110 40 -96 L 48 0 L -48 0 Z" fill={farge} />
            <circle cx={0} cy={-132} r={32} fill="#e8c39e" />
            <circle cx={-11} cy={-136} r={4} fill="#1e293b" />
            <circle cx={11} cy={-136} r={4} fill="#1e293b" />
            <path
                d="M -12 -120 Q 0 -114 12 -120"
                stroke="#1e293b"
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
            />
            {krone && (
                <path
                    d="M -30 -160 L -30 -184 L -15 -170 L 0 -192 L 15 -170 L 30 -184 L 30 -160 Z"
                    fill="#facc15"
                    stroke="#a16207"
                    strokeWidth={3}
                />
            )}
            {hatt === 'prest' && (
                <path
                    d="M -26 -100 L 26 -100 L 22 -88 L -22 -88 Z"
                    fill="#ffffff"
                    stroke="#1e293b"
                    strokeWidth={2}
                />
            )}
            {hatt === 'offiser' && (
                <rect x={-32} y={-176} width={64} height={22} rx={4} fill="#14532d" />
            )}
            {(hatt === 'dommer' || hatt === 'jurist') && (
                <rect x={-30} y={-172} width={60} height={16} rx={3} fill="#0f172a" />
            )}
        </g>
    );
}
