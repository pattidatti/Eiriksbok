import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Html } from '@react-three/drei';
import type * as THREE from 'three';
import type { P3 } from './felles3d';

/** Skilt, kort og flater som flere av visualene i Angkor-filmen deler. */

/** Samlet geometri med farge per del. */
export function Klump({
    g,
    pos = [0, 0, 0],
    yaw = 0,
    s = 1,
}: {
    g: THREE.BufferGeometry;
    pos?: P3;
    yaw?: number;
    s?: number;
}) {
    return (
        <mesh geometry={g} position={pos} rotation={[0, yaw, 0]} scale={s}>
            <meshLambertMaterial vertexColors />
        </mesh>
    );
}

/** Ekstra lys forfra, så skyggesidene ikke blir svarte, og tynnere tåke for bilder ovenfra. */
export function Lys() {
    return (
        <>
            <directionalLight color="#fff1d6" position={[28, 18, 40]} intensity={1.1} />
            <fog attach="fog" args={['#f0dcb8', 110, 330]} />
        </>
    );
}

/** Skilt festet til et punkt i 3D-scenen. */
export function Merke({
    pos,
    farge = '#3b2716',
    children,
}: {
    pos: P3;
    farge?: string;
    children: ReactNode;
}) {
    return (
        <Html position={pos} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="px-4 py-1 rounded-xl font-bold text-2xl whitespace-nowrap text-center"
                style={{ background: '#fffdf7', color: farge, border: `3px solid ${farge}` }}
            >
                {children}
            </motion.div>
        </Html>
    );
}

/** Brikke nederst i midten av en 3D-scene. */
export function Brikke({ children, farge = '#3b2716' }: { children: ReactNode; farge?: string }) {
    return (
        <div
            className="absolute inset-x-0 flex justify-center pointer-events-none"
            style={{ bottom: '5%' }}
        >
            <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="px-6 py-3 rounded-2xl font-bold shadow-xl text-center"
                style={{ background: '#fffdf7', color: farge, fontSize: 28 }}
            >
                {children}
            </motion.div>
        </div>
    );
}

/** SVG-flate på 1600x900. */
export function Tegning({ bakgrunn, children }: { bakgrunn: string; children: ReactNode }) {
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

export function Tittel({ tekst, farge = '#3b2716' }: { tekst: string; farge?: string }) {
    return (
        <motion.text
            key={tekst}
            x={800}
            y={88}
            textAnchor="middle"
            fontSize={58}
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
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

/** SVG-kort med én eller flere linjer, sentrert på (x, y). */
export function SvgKort({
    x,
    y,
    b,
    linjer,
    farge = '#3b2716',
    str = 38,
}: {
    x: number;
    y: number;
    b: number;
    linjer: string[];
    farge?: string;
    str?: number;
}) {
    const lh = str * 1.22;
    const h = linjer.length * lh + str * 0.7;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={16}
                fill="#fffdf7"
                stroke={farge}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y + (i - (linjer.length - 1) / 2) * lh + str * 0.35}
                    textAnchor="middle"
                    fontSize={str}
                    fontWeight={700}
                    fill={farge}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}
