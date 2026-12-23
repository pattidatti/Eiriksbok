import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Html } from '@react-three/drei';

/** Små byggeklosser som flere av filmens visualer deler: skilt over 3D, kort og 2D-hjelpere. */

/** Skilt festet til et punkt i 3D-scenen. Rendres bare når det skal synes. */
export function Merke({
    pos,
    farge = '#1e293b',
    children,
}: {
    pos: [number, number, number];
    farge?: string;
    children: ReactNode;
}) {
    return (
        <Html position={pos} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="px-4 py-1 rounded-xl font-bold text-2xl whitespace-nowrap text-center"
                style={{ background: '#fffdf7', color: farge, border: `3px solid ${farge}` }}
            >
                {children}
            </motion.div>
        </Html>
    );
}

/** Replikk eller forklaring i DOM, plassert på filmens flate på 1000x562. */
export function Kort({
    x,
    y,
    b,
    hvem,
    farge = '#1e293b',
    forsinkelse = 0.2,
    str = 26,
    children,
}: {
    x: number;
    y: number;
    b: number;
    hvem?: string;
    farge?: string;
    forsinkelse?: number;
    str?: number;
    children: ReactNode;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: forsinkelse, duration: 0.45 }}
            className="absolute rounded-2xl px-5 py-3 shadow-xl"
            style={{ left: x, top: y, width: b, background: '#fffdf7', borderLeft: `8px solid ${farge}` }}
        >
            {hvem && (
                <div className="font-bold" style={{ color: farge, fontSize: 21 }}>
                    {hvem}
                </div>
            )}
            <div className="font-bold leading-snug" style={{ color: '#1e293b', fontSize: str }}>
                {children}
            </div>
        </motion.div>
    );
}

/** SVG-innhold som bare finnes mens det skal synes. */
export function Vis({
    vis,
    forsinkelse = 0,
    children,
}: {
    vis: boolean;
    forsinkelse?: number;
    children: ReactNode;
}) {
    if (!vis) return null;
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

/** Flytter innhold tegnet rundt (0, 0). CSS-overgang, så den tåler hopp mellom beats. */
export function Plass({
    x,
    y,
    rot = 0,
    skala = 1,
    synlig = 1,
    children,
}: {
    x: number;
    y: number;
    rot?: number;
    skala?: number;
    synlig?: number;
    children: ReactNode;
}) {
    return (
        <g
            style={{
                transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${skala})`,
                transition: 'transform 1.1s cubic-bezier(0.3, 0.7, 0.2, 1), opacity 0.6s',
                opacity: synlig,
            }}
        >
            {children}
        </g>
    );
}

/** Overskrift på 2D-flatene (1600x900). */
export function Tittel({ tekst, farge = '#1e293b' }: { tekst: string; farge?: string }) {
    return (
        <motion.text
            key={tekst}
            x={800}
            y={92}
            textAnchor="middle"
            fontSize={60}
            fontWeight={700}
            fontFamily='Georgia, "Times New Roman", serif'
            fill={farge}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {tekst}
        </motion.text>
    );
}

/** Avkryssing: grønn hake eller rødt kryss i en sirkel, tegnet rundt (0, 0). */
export function Dom({ ok, r = 34 }: { ok: boolean; r?: number }) {
    return (
        <g>
            <circle r={r} fill={ok ? '#0f766e' : '#c62828'} stroke="#fff" strokeWidth={5} />
            <path
                d={
                    ok
                        ? `M${-r * 0.45},${r * 0.02} L${-r * 0.1},${r * 0.38} L${r * 0.48},${-r * 0.36}`
                        : `M${-r * 0.38},${-r * 0.38} L${r * 0.38},${r * 0.38} M${r * 0.38},${-r * 0.38} L${-r * 0.38},${r * 0.38}`
                }
                fill="none"
                stroke="#fff"
                strokeWidth={r * 0.24}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </g>
    );
}
