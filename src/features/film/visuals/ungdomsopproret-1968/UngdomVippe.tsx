import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * De mørke sidene og den overraskende virkningen, tegnet i 2D.
 * Beat 0-1: et lite, mørkt hjørne av opprøret: noen få gikk over til vold, RAF i Vest-Tyskland.
 * Beat 2-3: argumentet «staten bestemmer for mye» starter hos de unge på venstresiden og blir
 * brukt av høyresiden mot «formynderstaten». Beat 4: vippa tipper mot høyre, en høyrebølge senere.
 * Ingen vold vises, bare kort.
 */

const B = 1600;
const H = 900;
const VENSTRE = '#dc2626';
const HOYRE = '#2563eb';

function Kort({
    x,
    y,
    linjer,
    fs = 40,
    bakgrunn = '#ffffff',
    farge = '#0f172a',
}: {
    x: number;
    y: number;
    linjer: string[];
    fs?: number;
    bakgrunn?: string;
    farge?: string;
}) {
    const b = Math.max(...linjer.map((l) => l.length)) * fs * 0.6 + 56;
    const h = linjer.length * fs * 1.25 + 36;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y}
                width={b}
                height={h}
                rx={22}
                fill={bakgrunn}
                stroke="#cbd5e1"
                strokeWidth={2}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y + 18 + fs * 1.25 * (i + 0.5)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={fs}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? farge : '#475569'}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

function Tittel({ tekst }: { tekst: string }) {
    return (
        <motion.text
            key={tekst}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            x={B / 2}
            y={90}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={54}
            fontWeight={900}
            fill="#0f172a"
        >
            {tekst}
        </motion.text>
    );
}

function Morkt({ beat }: { beat: number }) {
    // En stor, lys mengde (opprøret) og et lite, mørkt felt i hjørnet (noen få).
    return (
        <>
            <Tittel tekst="De mørke sidene" />
            <rect x={180} y={220} width={1240} height={420} rx={40} fill="#fde68a" />
            <text
                x={700}
                y={430}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={64}
                fontWeight={900}
                fill="#92400e"
            >
                Opprøret
            </text>
            <Kort x={1190} y={690} linjer={['Noen få: vold']} fs={42} bakgrunn="#e5e7eb" />
            {beat >= 1 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <Kort
                        x={500}
                        y={690}
                        linjer={[
                            'Vest-Tyskland: terrorgruppen RAF',
                            'drepte og kidnappet flere mennesker',
                        ]}
                        fs={38}
                        bakgrunn="#fee2e2"
                        farge="#7f1d1d"
                    />
                </motion.g>
            )}
        </>
    );
}

function Vippe({ beat }: { beat: number }) {
    const vinkel = beat >= 4 ? 9 : 0; // positiv: høyre side synker
    const r = (vinkel * Math.PI) / 180;
    const cx = 800;
    const cy = 640;
    const L = 560;
    const vx = cx - Math.cos(r) * L;
    const vy = cy - Math.sin(r) * L;
    const hx = cx + Math.cos(r) * L;
    const hy = cy + Math.sin(r) * L;
    return (
        <>
            <Tittel tekst={beat >= 4 ? 'Senere: en høyrebølge' : 'En overraskende virkning'} />
            {/* Vippa */}
            <path d={`M ${cx - 70} 760 L ${cx} ${cy + 10} L ${cx + 70} 760 Z`} fill="#64748b" />
            <motion.line
                initial={false}
                animate={{ x1: vx, y1: vy, x2: hx, y2: hy }}
                transition={{ duration: 1.4 }}
                stroke="#334155"
                strokeWidth={18}
                strokeLinecap="round"
            />
            <motion.g
                initial={false}
                animate={{ x: vx - (cx - L), y: vy - cy }}
                transition={{ duration: 1.4 }}
            >
                <rect
                    x={cx - L - 140}
                    y={cy - 110}
                    width={280}
                    height={100}
                    rx={20}
                    fill={VENSTRE}
                />
                <text
                    x={cx - L}
                    y={cy - 60}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={42}
                    fontWeight={900}
                    fill="#ffffff"
                >
                    Venstre
                </text>
            </motion.g>
            <motion.g
                initial={false}
                animate={{ x: hx - (cx + L), y: hy - cy }}
                transition={{ duration: 1.4 }}
            >
                <rect x={cx + L - 140} y={cy - 110} width={280} height={100} rx={20} fill={HOYRE} />
                <text
                    x={cx + L}
                    y={cy - 60}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={42}
                    fontWeight={900}
                    fill="#ffffff"
                >
                    Høyre
                </text>
            </motion.g>
            {/* Argumentet: starter hos de unge, blir brukt av høyresiden */}
            <motion.g
                initial={false}
                animate={{ x: beat >= 3 ? 640 : 0 }}
                transition={{ duration: 1.4, ease: 'easeInOut' }}
            >
                <Kort
                    x={480}
                    y={190}
                    linjer={['De unge:', 'staten bestemmer for mye']}
                    fs={40}
                    bakgrunn="#fff7ed"
                    farge="#9a3412"
                />
            </motion.g>
            {beat >= 3 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.3 }}
                >
                    <Kort
                        x={1120}
                        y={350}
                        linjer={[
                            'Høyresiden: nei til «formynderstaten»',
                            'en stat som blander seg for mye inn',
                        ]}
                        fs={34}
                        bakgrunn="#dbeafe"
                        farge="#1e3a8a"
                    />
                </motion.g>
            )}
        </>
    );
}

export function UngdomVippe({ beat }: VisualProps) {
    return (
        <div className="absolute inset-0" style={{ background: '#f8f4ec' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {beat <= 1 ? <Morkt beat={beat} /> : <Vippe beat={beat} />}
            </svg>
        </div>
    );
}
