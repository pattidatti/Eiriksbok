import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/** Felles biter for 2D-visualene og merkelappene i filmen om mesopotamisk religion. */

export const B = 1600;
export const H = 900;

export const FARGE = {
    bakgrunn: '#f4ead8',
    leire: '#c9a273',
    leireMork: '#8a6844',
    blekk: '#1e293b',
    gra: '#64748b',
    gull: '#b7791f',
    blaa: '#1d4ed8',
    rod: '#b91c1c',
    gronn: '#0f766e',
    lilla: '#6d28d9',
} as const;

/** Overskrift øverst i bildet. Bytter tekst med en myk overgang. */
export function Overskrift({ tekst }: { tekst: string | null }) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: 18 }}
        >
            <AnimatePresence mode="wait">
                {tekst && (
                    <motion.div
                        key={tekst}
                        initial={{ opacity: 0, y: -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.45 }}
                        className="px-6 py-2.5 rounded-2xl bg-white/95 shadow-xl font-black text-slate-900 text-center"
                        style={{ fontSize: 28, maxWidth: 900 }}
                    >
                        {tekst}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/** Merkelapp øverst over et 3D-lerret (ikke inni en Flate). */
export function Lapp({ tekst }: { tekst: string }) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ top: '5%' }}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="px-6 py-2.5 rounded-2xl bg-white/90 text-slate-900 font-black shadow-xl text-center"
                    style={{ fontSize: 30, maxWidth: 880 }}
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/** Tekst i SVG med hvit kant, så den kan leses oppå alt. Animerer bare opacity. */
export function Tekst({
    x,
    y,
    children,
    synlig = true,
    farge = FARGE.blekk,
    storrelse = 34,
    anker = 'middle',
    vekt = 800,
    kant = '#ffffff',
}: {
    x: number;
    y: number;
    children: ReactNode;
    synlig?: boolean;
    farge?: string;
    storrelse?: number;
    anker?: 'start' | 'middle' | 'end';
    vekt?: number;
    kant?: string;
}) {
    if (!synlig) return null;
    return (
        <motion.text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={storrelse}
            fontWeight={vekt}
            fill={farge}
            stroke={kant}
            strokeWidth={storrelse / 5}
            paintOrder="stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
        >
            {children}
        </motion.text>
    );
}

/** En gruppe som tones inn. Skjult innhold tas bort helt (guiden §3c punkt 53). */
export function Vis({
    synlig,
    children,
    forsinkelse = 0,
    dempet = false,
}: {
    synlig: boolean;
    children: ReactNode;
    forsinkelse?: number;
    dempet?: boolean;
}) {
    if (!synlig) return null;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: dempet ? 0.15 : 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** Et kort med tekst i HTML over SVG-en, på 1000x562-flaten (guiden §3c punkt 26). */
export function Kort({
    synlig,
    venstre,
    topp,
    bredde,
    farge = FARGE.blekk,
    children,
    storrelse = 22,
}: {
    synlig: boolean;
    venstre: number;
    topp: number;
    bredde: number;
    farge?: string;
    children: ReactNode;
    storrelse?: number;
}) {
    return (
        <AnimatePresence>
            {synlig && (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="absolute rounded-2xl bg-white/95 shadow-xl font-extrabold text-center"
                    style={{
                        left: venstre,
                        top: topp,
                        width: bredde,
                        padding: '10px 14px',
                        fontSize: storrelse,
                        lineHeight: 1.2,
                        color: farge,
                        borderLeft: `6px solid ${farge}`,
                    }}
                >
                    {children}
                </motion.div>
            )}
        </AnimatePresence>
    );
}

/** En enkel menneskefigur: hode og kjortel. (x, y) er føttene. */
export function Person({
    x,
    y,
    farge,
    skala = 1,
}: {
    x: number;
    y: number;
    farge: string;
    skala?: number;
}) {
    const s = skala;
    return (
        <g>
            <circle cx={x} cy={y - 118 * s} r={22 * s} fill="#c08a5c" />
            <path
                d={`M ${x - 34 * s} ${y} L ${x - 26 * s} ${y - 72 * s} Q ${x} ${y - 100 * s} ${x + 26 * s} ${y - 72 * s} L ${x + 34 * s} ${y} Z`}
                fill={farge}
            />
        </g>
    );
}

/** Kileskrift-tegn: en kile (trekant med hale). */
export function Kile({
    x,
    y,
    s = 1,
    vinkel = 0,
    farge = FARGE.leireMork,
}: {
    x: number;
    y: number;
    s?: number;
    vinkel?: number;
    farge?: string;
}) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${vinkel}) scale(${s})`}>
            <path d="M -8 -9 L 8 -9 L 0 3 Z" fill={farge} />
            <path d="M 0 2 L 0 22" stroke={farge} strokeWidth={3} strokeLinecap="round" />
        </g>
    );
}
