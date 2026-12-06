import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

/** Små SVG-byggeklosser for 2D-visualene på flaten 1600x900. */

/** Viser innholdet fra en beat, med en myk inntoning. Skjult innhold rendres ikke (§3c punkt 53). */
export function Vis({
    na,
    children,
    forsinkelse = 0,
    dempet = false,
}: {
    na: boolean;
    children: ReactNode;
    forsinkelse?: number;
    dempet?: boolean;
}) {
    if (!na) return null;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: dempet ? 0.25 : 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** Tekst med hvit kant, så den leses over alt. */
export function Tekst({
    x,
    y,
    children,
    farge = '#0f172a',
    anker = 'middle',
    str = 38,
    vekt = 800,
    kant = true,
}: {
    x: number;
    y: number;
    children: ReactNode;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    str?: number;
    vekt?: number;
    kant?: boolean;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={vekt}
            fill={farge}
            stroke={kant ? '#ffffff' : undefined}
            strokeWidth={kant ? str / 5 : undefined}
            paintOrder="stroke"
            fontFamily="Outfit, Inter, sans-serif"
        >
            {children}
        </text>
    );
}

/**
 * Et kort med tekst: bredden regnes ut fra den lengste linja (ca. 0,6 x skriftstørrelse per
 * tegn for fet skrift, guiden §3c punkt 29).
 */
export function SvgKort({
    x,
    y,
    linjer,
    farge = '#0f172a',
    str = 36,
    bakgrunn = '#ffffff',
}: {
    x: number;
    y: number;
    linjer: string[];
    farge?: string;
    str?: number;
    bakgrunn?: string;
}) {
    const lengst = Math.max(...linjer.map((l) => l.length));
    const b = lengst * str * 0.6 + 56;
    const h = linjer.length * str * 1.25 + 34;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={22}
                fill={bakgrunn}
                stroke={farge}
                strokeWidth={4}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x}
                    y={y - h / 2 + 17 + str * 1.25 * (i + 0.8)}
                    textAnchor="middle"
                    fontSize={str}
                    fontWeight={800}
                    fill={farge}
                    fontFamily="Outfit, Inter, sans-serif"
                >
                    {l}
                </text>
            ))}
        </g>
    );
}
