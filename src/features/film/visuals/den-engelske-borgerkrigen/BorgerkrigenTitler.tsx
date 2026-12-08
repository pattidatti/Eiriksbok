import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { TelleTall } from '../shared';

/**
 * Titlene til salgs: kongen til venstre med en pengehaug som vokser, og til høyre ett
 * adelsbrev med rødt segl per solgt tittel, nøyaktig 266 (19 x 14). På beat 1 dempes
 * brevene, og en tett mengde av gamle støttespillere reiser seg og blir røde av sinne.
 */

const KOLONNER = 19;
const RADER = 14;
const X0 = 600;
const Y0 = 165;
const CW = 48;
const RH = 42;
const ANTALL = KOLONNER * RADER; // 266

const KONGEFARGE = '#7e22ce';
const GULL = '#ca8a04';
const SEGL = '#b91c1c';

/** Mengden: tre rader som ligger over hverandre, så den ikke kan telles. */
const MENGDE = (() => {
    const ut: { x: number; y: number; rad: number; i: number }[] = [];
    const rader = [
        { y: 610, start: 628, steg: 38 },
        { y: 680, start: 610, steg: 40 },
        { y: 750, start: 622, steg: 42 },
    ];
    rader.forEach((r, rad) => {
        for (let x = r.start, i = 0; x <= 1500; x += r.steg, i++) {
            ut.push({ x: x + ((i * 7) % 11) - 5, y: r.y + ((i * 13) % 9) - 4, rad, i });
        }
    });
    return ut;
})();

function Brev({ i }: { i: number }) {
    const kol = i % KOLONNER;
    const rad = Math.floor(i / KOLONNER);
    const x = X0 + kol * CW;
    const y = Y0 + rad * RH;
    return (
        <g className="bk-brev" style={{ animationDelay: `${Math.round(i * 5.5)}ms` }}>
            <rect
                x={x}
                y={y}
                width={38}
                height={30}
                rx={3}
                fill="#fdf6e3"
                stroke="#a16207"
                strokeWidth={2}
            />
            <line x1={x + 6} y1={y + 9} x2={x + 30} y2={y + 9} stroke="#cbb68c" strokeWidth={2} />
            <line x1={x + 6} y1={y + 16} x2={x + 22} y2={y + 16} stroke="#cbb68c" strokeWidth={2} />
            <circle cx={x + 29} cy={y + 22} r={6} fill={SEGL} />
        </g>
    );
}

function Person({ x, y, rad, sint }: { x: number; y: number; rad: number; sint: boolean }) {
    const kropp = ['#57534e', '#44403c', '#292524'][rad];
    const hud = sint ? '#f87171' : '#e8c39e';
    return (
        <g>
            <path
                d={`M ${x - 26} ${y + 140} Q ${x - 26} ${y + 34} ${x} ${y + 30} Q ${x + 26} ${y + 34} ${x + 26} ${y + 140} Z`}
                fill={kropp}
            />
            {/* Hatt */}
            <rect x={x - 22} y={y - 40} width={44} height={8} rx={2} fill="#1c1917" />
            <rect x={x - 13} y={y - 62} width={26} height={24} rx={3} fill="#1c1917" />
            <circle cx={x} cy={y - 10} r={24} fill={hud} style={{ transition: 'fill 0.8s' }} />
            {sint && (
                <g stroke="#1c1917" strokeWidth={3} strokeLinecap="round">
                    <line x1={x - 13} y1={y - 20} x2={x - 3} y2={y - 14} />
                    <line x1={x + 13} y1={y - 20} x2={x + 3} y2={y - 14} />
                    <path d={`M ${x - 8} ${y + 4} Q ${x} ${y - 2} ${x + 8} ${y + 4}`} fill="none" />
                </g>
            )}
        </g>
    );
}

function Konge() {
    const x = 270;
    const mynter = 9;
    return (
        <g>
            {/* Kappe */}
            <path
                d={`M ${x - 95} 840 Q ${x - 80} 560 ${x} 545 Q ${x + 80} 560 ${x + 95} 840 Z`}
                fill={KONGEFARGE}
            />
            <path
                d={`M ${x - 12} 560 L ${x + 12} 560 L ${x + 8} 840 L ${x - 8} 840 Z`}
                fill="#f5f5f4"
            />
            {/* Hode og krone */}
            <circle cx={x} cy={500} r={52} fill="#e8c39e" />
            <path
                d={`M ${x - 24} 520 Q ${x} 530 ${x + 24} 520 L ${x + 16} 542 Q ${x} 566 ${x - 16} 542 Z`}
                fill="#6b4f3a"
            />
            <path
                d={`M ${x - 18} 516 Q ${x} 508 ${x + 18} 516`}
                fill="none"
                stroke="#6b4f3a"
                strokeWidth={5}
                strokeLinecap="round"
            />
            <circle cx={x - 18} cy={492} r={5} fill="#1c1917" />
            <circle cx={x + 18} cy={492} r={5} fill="#1c1917" />
            <path
                d={`M ${x - 46} 455 L ${x - 50} 405 L ${x - 24} 430 L ${x} 392 L ${x + 24} 430 L ${x + 50} 405 L ${x + 46} 455 Z`}
                fill={GULL}
                stroke="#a16207"
                strokeWidth={3}
            />
            {/* Pengehaugen ved føttene */}
            {Array.from({ length: mynter }, (_, i) => (
                <motion.ellipse
                    key={i}
                    cx={430 + (i % 3) * 34}
                    cy={828 - Math.floor(i / 3) * 18}
                    rx={30}
                    ry={10}
                    fill={GULL}
                    stroke="#a16207"
                    strokeWidth={2}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 + i * 0.16, duration: 0.3 }}
                />
            ))}
        </g>
    );
}

export function BorgerkrigenTitler({ beat }: VisualProps<Record<string, never>>) {
    const sint = beat >= 1;
    return (
        <div className="absolute inset-0" style={{ background: '#f5efe3' }}>
            <svg
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid meet"
                className="h-full w-full"
            >
                <style>{`
                    .bk-brev { animation: bk-vis 0.35s ease-out both; transform-box: fill-box; transform-origin: center; }
                    @keyframes bk-vis { from { opacity: 0; transform: scale(0.3); } to { opacity: 1; transform: none; } }
                `}</style>

                <AnimatePresence mode="wait">
                    <motion.text
                        key={sint ? 'sint' : 'salg'}
                        x={800}
                        y={100}
                        textAnchor="middle"
                        fontSize={56}
                        fontWeight={800}
                        fill="#1c1917"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        {sint ? 'Gamle venner blir sinte' : 'Adelstitler til salgs'}
                    </motion.text>
                </AnimatePresence>

                {/* Tellerkortet */}
                <g>
                    <rect
                        x={60}
                        y={165}
                        width={480}
                        height={190}
                        rx={18}
                        fill="#ffffff"
                        stroke="#e7e5e4"
                        strokeWidth={2}
                    />
                    <text
                        x={300}
                        y={268}
                        textAnchor="middle"
                        fontSize={96}
                        fontWeight={800}
                        fill="#a16207"
                    >
                        <TelleTall verdi={ANTALL} varighet={1.6} />
                    </text>
                    <text x={300} y={322} textAnchor="middle" fontSize={28} fill="#44403c">
                        titler solgt, bare i England
                    </text>
                </g>

                <Konge />

                {/* Ett brev per solgt tittel */}
                <motion.g animate={{ opacity: sint ? 0.14 : 1 }} transition={{ duration: 0.8 }}>
                    {Array.from({ length: ANTALL }, (_, i) => (
                        <Brev key={i} i={i} />
                    ))}
                </motion.g>
                {!sint && (
                    <text x={1056} y={815} textAnchor="middle" fontSize={30} fill="#57534e">
                        Ett brev med segl = én solgt adelstittel
                    </text>
                )}

                <AnimatePresence>
                    {sint && (
                        <motion.g
                            key="mengde"
                            initial={{ opacity: 0, y: 80 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.9, ease: 'easeOut' }}
                        >
                            {MENGDE.map((p) => (
                                <Person key={`${p.rad}-${p.i}`} x={p.x} y={p.y} rad={p.rad} sint />
                            ))}
                        </motion.g>
                    )}
                </AnimatePresence>
                {sint && (
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.5 }}
                    >
                        <rect
                            x={656}
                            y={330}
                            width={800}
                            height={150}
                            rx={18}
                            fill="#ffffff"
                            stroke={SEGL}
                            strokeWidth={3}
                        />
                        <text
                            x={1056}
                            y={392}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill="#1c1917"
                        >
                            Skatt og solgte titler:
                        </text>
                        <text x={1056} y={446} textAnchor="middle" fontSize={32} fill={SEGL}>
                            mange av kongens gamle venner blir sinte
                        </text>
                    </motion.g>
                )}
            </svg>
        </div>
    );
}
