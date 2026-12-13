import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { FONT } from './stil';

/** Felles byggeklosser for 2D-visualene i filmen om ikke-aggresjonsprinsippet (NAP). */

/** SVG-flate i 16:9 som 2D-visualene tegner på. */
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

/** Tekst som tones inn og ut. Animerer bare opacity (guiden §3c punkt 10). */
export function Tekst({
    x,
    y,
    children,
    str = 40,
    farge = '#0f172a',
    vis = true,
    vekt = 800,
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    vis?: boolean;
    vekt?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    if (!vis) return null;
    return (
        <motion.text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={vekt}
            fill={farge}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            style={FONT}
        >
            {children}
        </motion.text>
    );
}

/** Bredden et kort trenger for en tekst (fet skrift, ca. 0,62 x skriftstørrelse per tegn). */
function bredde(tekst: string, str: number, luft = 60) {
    return Math.round(tekst.length * str * 0.62 + luft);
}

/** Avrundet kort med én linje tekst, sentrert i (x, y). Bredden følger teksten. */
export function Kort({
    x,
    y,
    tekst,
    vis = true,
    str = 36,
    farge = '#ffffff',
    tekstFarge = '#0f172a',
    kant = '#cbd5e1',
}: {
    x: number;
    y: number;
    tekst: string;
    vis?: boolean;
    str?: number;
    farge?: string;
    tekstFarge?: string;
    kant?: string;
}) {
    if (!vis) return null;
    const b = bredde(tekst, str);
    const h = str * 2;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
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
        </motion.g>
    );
}

/** Synlig fra en beat: en gruppe som tones inn. Skjult innhold rendres ikke (§3c punkt 53). */
export function Vis({ vis, children }: { vis: boolean; children: ReactNode }) {
    if (!vis) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            {children}
        </motion.g>
    );
}

/** Rødt kryss eller grønn hake i en sirkel, sentrert i (x, y). */
export function Merke({ x, y, ok, r = 44 }: { x: number; y: number; ok: boolean; r?: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={r} fill={ok ? '#15803d' : '#b91c1c'} />
            {ok ? (
                <path
                    d={`M ${x - r * 0.45} ${y} L ${x - r * 0.1} ${y + r * 0.38} L ${x + r * 0.5} ${y - r * 0.35}`}
                    stroke="#fff"
                    strokeWidth={r * 0.2}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            ) : (
                <path
                    d={`M ${x - r * 0.38} ${y - r * 0.38} L ${x + r * 0.38} ${y + r * 0.38} M ${x + r * 0.38} ${y - r * 0.38} L ${x - r * 0.38} ${y + r * 0.38}`}
                    stroke="#fff"
                    strokeWidth={r * 0.2}
                    strokeLinecap="round"
                />
            )}
        </g>
    );
}

/** Merkelapper øverst i en 3D-scene: linjer under hverandre, og en valgfri rad side om side. */
export function Merkelapper({
    nokkel,
    linjer,
    rad,
}: {
    nokkel: string;
    linjer: string[];
    rad?: string[];
}) {
    return (
        <div className="absolute top-[6%] left-0 right-0 flex flex-col items-center gap-2 pointer-events-none">
            {linjer.map((m, i) => (
                <motion.div
                    key={`${nokkel}-${i}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.5, duration: 0.5 }}
                    className="px-5 py-2 rounded-2xl font-bold text-3xl shadow-xl whitespace-nowrap bg-white/90 text-slate-900"
                    style={FONT}
                >
                    {m}
                </motion.div>
            ))}
            {rad && (
                <div className="flex flex-row gap-40">
                    {rad.map((m, i) => (
                        <motion.div
                            key={`${nokkel}-rad-${i}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 + i * 0.8, duration: 0.5 }}
                            className="px-5 py-2 rounded-2xl font-bold text-3xl shadow-xl whitespace-nowrap bg-white/90 text-slate-900"
                            style={FONT}
                        >
                            {m}
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}

/** Overskrift øverst i en 2D-visual, på en hvit plate som følger tekstlengden. */
export function Overskrift({ tekst, str = 50 }: { tekst: string; str?: number }) {
    const b = Math.round(tekst.length * str * 0.6 + 90);
    return (
        <g>
            <rect x={800 - b / 2} y={24} width={b} height={str + 46} rx={24} fill="#ffffff" opacity={0.95} />
            <motion.text
                key={tekst}
                x={800}
                y={24 + (str + 46) / 2 + str * 0.35}
                textAnchor="middle"
                fontSize={str}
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

/** Snakkeboble med én linje tekst. Spissen peker ned mot (x, y). */
export function Boble({
    x,
    y,
    tekst,
    str = 34,
    farge = '#ffffff',
    tekstFarge = '#0f172a',
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    farge?: string;
    tekstFarge?: string;
}) {
    const b = Math.round(tekst.length * str * 0.62 + 60);
    const h = str * 2.1;
    const topp = y - 30 - h;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <rect x={x - b / 2} y={topp} width={b} height={h} rx={h / 2.5} fill={farge} stroke="#94a3b8" strokeWidth={3} />
            <path d={`M ${x - 18} ${y - 32} L ${x} ${y} L ${x + 18} ${y - 32} Z`} fill={farge} />
            <text x={x} y={topp + h / 2 + str * 0.35} textAnchor="middle" fontSize={str} fontWeight={800} fill={tekstFarge} style={FONT}>
                {tekst}
            </text>
        </motion.g>
    );
}
