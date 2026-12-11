import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { BLEKK, HUD, KAPPE } from './felles2d';

/** Delte 2D-biter i Sokrates-filmen: figur, merkelapp med kort og overskrift. */

/** En figur i kjortel. Står på (x, y) = føttene. */
export function Figur({
    x,
    y,
    farge = '#2f5d8a',
    skala = 1,
    sokrates = false,
    hjelm = false,
    sover = false,
    dempet = false,
}: {
    x: number;
    y: number;
    farge?: string;
    skala?: number;
    sokrates?: boolean;
    hjelm?: boolean;
    sover?: boolean;
    dempet?: boolean;
}) {
    const kappe = sokrates ? KAPPE : farge;
    return (
        <motion.g
            initial={false}
            animate={{ opacity: dempet ? 0.3 : 1 }}
            transition={{ duration: 0.6 }}
        >
            <g transform={`translate(${x}, ${y}) scale(${skala})`}>
                <path
                    d="M -42 0 L -26 -150 L 26 -150 L 42 0 Z"
                    fill={kappe}
                    stroke="#57534e"
                    strokeWidth={3}
                />
                <path d="M -26 -150 L 26 -150 L 10 -60 Z" fill="#00000014" />
                <circle cx={0} cy={-185} r={36} fill={HUD} stroke="#7c2d12" strokeWidth={3} />
                {sokrates && (
                    <>
                        <path
                            d="M -30 -178 Q 0 -120 30 -178 Q 0 -160 -30 -178 Z"
                            fill="#cbd5e1"
                            stroke="#64748b"
                            strokeWidth={2}
                        />
                        <path
                            d="M -36 -196 Q -30 -224 0 -222 Q -20 -214 -36 -196 Z"
                            fill="#d6d3d1"
                        />
                    </>
                )}
                {hjelm && (
                    <>
                        <path
                            d="M -38 -190 Q -38 -228 0 -228 Q 38 -228 38 -190 Z"
                            fill="#b08d3a"
                            stroke="#78350f"
                            strokeWidth={3}
                        />
                        <rect x={-6} y={-262} width={12} height={36} fill="#b91c1c" />
                    </>
                )}
                {sover ? (
                    <>
                        <line
                            x1={-16}
                            y1={-188}
                            x2={-6}
                            y2={-188}
                            stroke={BLEKK}
                            strokeWidth={4}
                            strokeLinecap="round"
                        />
                        <line
                            x1={6}
                            y1={-188}
                            x2={16}
                            y2={-188}
                            stroke={BLEKK}
                            strokeWidth={4}
                            strokeLinecap="round"
                        />
                    </>
                ) : (
                    <>
                        <circle cx={-11} cy={-190} r={4.5} fill={BLEKK} />
                        <circle cx={11} cy={-190} r={4.5} fill={BLEKK} />
                    </>
                )}
            </g>
        </motion.g>
    );
}

/** Kort med tekst, midtstilt på (x, y). Bredden måles ut fra teksten. */
export function Etikett({
    x,
    y,
    tekst,
    str = 34,
    farge = BLEKK,
    fyll = '#ffffff',
    tekstFarge,
    forsinkelse = 0,
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    farge?: string;
    fyll?: string;
    tekstFarge?: string;
    forsinkelse?: number;
}) {
    const b = tekst.length * str * 0.62 + 48;
    const h = str * 1.7;
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={16}
                fill={fyll}
                stroke={farge}
                strokeWidth={5}
            />
            <text
                x={x}
                y={y + str * 0.36}
                textAnchor="middle"
                fontSize={str}
                fontWeight={800}
                fill={tekstFarge ?? farge}
            >
                {tekst}
            </text>
        </motion.g>
    );
}

/** Overskrift øverst (DOM, tegnet for 1000x562 inni Flate). */
export function Overskrift({ tekst }: { tekst: string }) {
    return (
        <div className="absolute inset-x-0 top-[22px] flex justify-center">
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="px-6 py-2 rounded-2xl bg-slate-900/90 text-white font-black shadow-xl"
                    style={{ fontSize: 30 }}
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

/** Innhold som bare vises når `vis` er sann, med inntoning. */
export function Vis({
    vis,
    children,
    forsinkelse = 0.2,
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
            transition={{ delay: forsinkelse, duration: 0.5 }}
        >
            {children}
        </motion.g>
    );
}
