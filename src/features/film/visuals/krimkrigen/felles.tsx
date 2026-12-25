import { type ReactNode } from 'react';
import { Html } from '@react-three/drei';
import { motion } from 'framer-motion';

/** Små byggeklosser som visualene i Krimkrigen-filmen deler. */

/** Merkelapp festet til et punkt i en 3D-scene. */
export function Merke({
    pos,
    tekst,
    farge = '#0f172a',
}: {
    pos: [number, number, number];
    tekst: string;
    farge?: string;
}) {
    return (
        <Html position={pos} center zIndexRange={[20, 10]}>
            <div
                className="text-2xl font-bold"
                style={{
                    whiteSpace: 'nowrap',
                    padding: '6px 14px',
                    borderRadius: 12,
                    background: 'rgba(255,255,255,0.95)',
                    color: farge,
                    border: `3px solid ${farge}`,
                }}
            >
                {tekst}
            </div>
        </Html>
    );
}

/** Kort over en 3D-scene, plassert i prosent av bildet. */
export function Kort({
    venstre,
    hoyre,
    topp,
    bunn,
    bredde,
    children,
}: {
    venstre?: string;
    hoyre?: string;
    topp?: string;
    bunn?: string;
    bredde: number;
    children: ReactNode;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute"
            style={{
                left: venstre,
                right: hoyre,
                top: topp,
                bottom: bunn,
                width: bredde,
                padding: '16px 20px',
                borderRadius: 18,
                background: 'rgba(255,253,246,0.96)',
                color: '#1f2937',
                boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
            }}
        >
            {children}
        </motion.div>
    );
}

/** Merkelapp i SVG. `x` er midten av kortet, `y` er midten i høyden. */
export function Skilt({
    x,
    y,
    linjer,
    farge = '#0f172a',
    str = 38,
}: {
    x: number;
    y: number;
    linjer: string[];
    farge?: string;
    str?: number;
}) {
    const b = Math.max(...linjer.map((l) => l.length)) * str * 0.6 + 48;
    const h = linjer.length * str * 1.25 + 24;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={16}
                fill="#fffdf6"
                stroke={farge}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={x}
                    y={y - h / 2 + 12 + str * (0.95 + i * 1.25)}
                    textAnchor="middle"
                    fontSize={str}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={farge}
                >
                    {l}
                </text>
            ))}
        </motion.g>
    );
}

/** Navn rett på kartet, med hvit kontur. */
export function Navn({
    x,
    y,
    tekst,
    farge = '#0f172a',
    str = 40,
    anker = 'middle',
}: {
    x: number;
    y: number;
    tekst: string;
    farge?: string;
    str?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <motion.text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={8}
            paintOrder="stroke"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
        >
            {tekst}
        </motion.text>
    );
}
