import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/** Smia: jernet hamres, kunsten går nordover, og ordet JERN blir smidd og ender i JERNBANE. */

function Ambolt() {
    return (
        <path
            d="M-250,-60 L230,-60 L230,-10 Q120,0 90,40 L90,90 L160,150 L-130,150 L-60,90 L-60,40 Q-110,0 -250,-60 Z"
            fill="#4b5563"
            stroke="#1f2937"
            strokeWidth={8}
            strokeLinejoin="round"
        />
    );
}

const GNISTER = Array.from({ length: 16 }, (_, i) => {
    const a = -Math.PI * (0.08 + (i / 15) * 0.84);
    const r = 110 + ((i * 53) % 90);
    return [Math.cos(a) * r, Math.sin(a) * r] as [number, number];
});

function Gnister() {
    return (
        <>
            {GNISTER.map(([x, y], i) => (
                <motion.path
                    key={i}
                    d={`M${x * 0.72},${y * 0.72} L${x},${y}`}
                    stroke={i % 2 ? '#fde047' : '#fb923c'}
                    strokeWidth={7}
                    strokeLinecap="round"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0, 1, 0, 1] }}
                    transition={{ duration: 2.4, delay: 0.3 }}
                />
            ))}
        </>
    );
}

/** Hammeren slår tre ganger og blir liggende mot jernet. */
function Hammer({ x, y }: { x: number; y: number }) {
    return (
        <g style={{ transform: `translate(${x}px, ${y}px)` }}>
            <motion.g
                initial={{ rotate: 38 }}
                animate={{ rotate: [38, 0, 38, 0, 38, 0] }}
                transition={{ duration: 2.4, delay: 0.2 }}
                style={{ transformBox: 'view-box' as never, transformOrigin: '360px -40px' }}
            >
                <rect
                    x={30}
                    y={-76}
                    width={330}
                    height={26}
                    rx={12}
                    fill="#8a5a2b"
                    stroke="#4a2f1b"
                    strokeWidth={5}
                />
                <rect
                    x={-44}
                    y={-124}
                    width={88}
                    height={122}
                    rx={10}
                    fill="#9ca3af"
                    stroke="#374151"
                    strokeWidth={7}
                />
            </motion.g>
        </g>
    );
}

const Glod = ({ children, x, y, str }: { children: string; x: number; y: number; str: number }) => (
    <text
        x={x}
        y={y}
        textAnchor="middle"
        fontSize={str}
        fontWeight={900}
        letterSpacing={str * 0.06}
        fill="#ffd35c"
        stroke="#e2571c"
        strokeWidth={str * 0.09}
        paintOrder="stroke"
    >
        {children}
    </text>
);

export function KelterneSmie({ beat }: VisualProps) {
    return (
        <Tegning bakgrunn="radial-gradient(circle at 50% 70%, #7a3a1c, #2b1a14 75%)">
            <Tittel
                tekst={
                    [
                        'Dyktige smeder',
                        'Kunsten kom nordover',
                        'Et ord fra kelterne?',
                        'Over to tusen år gammelt',
                    ][beat]
                }
                farge="#fdf6e3"
            />
            <Vis vis={beat === 0}>
                {/* Essa med glødende kull */}
                <path
                    d="M120,760 L120,520 L460,520 L460,760 Z"
                    fill="#6b5b50"
                    stroke="#2b1a14"
                    strokeWidth={8}
                />
                <path
                    d="M170,520 L230,250 L350,250 L410,520 Z"
                    fill="#54473e"
                    stroke="#2b1a14"
                    strokeWidth={8}
                />
                <ellipse cx={290} cy={520} rx={140} ry={34} fill="#fb923c" />
                <path
                    d="M200,520 Q220,420 260,470 Q290,360 320,460 Q360,410 380,520 Z"
                    fill="#fde047"
                />
                <g transform="translate(960 600)">
                    <Ambolt />
                    <rect
                        x={-190}
                        y={-88}
                        width={360}
                        height={28}
                        rx={8}
                        fill="#ffb347"
                        stroke="#e2571c"
                        strokeWidth={6}
                    />
                    <g transform="translate(20 -80)">
                        <Gnister />
                    </g>
                </g>
                <Hammer x={980} y={512} />
            </Vis>
            <Vis vis={beat === 1}>
                {/* Fra sør (nede) til nord (oppe): jernbarrene følger veien. */}
                <path
                    d="M360,740 C620,760 620,460 860,450 C1060,440 1060,260 1240,250"
                    fill="none"
                    stroke="#c9a35c"
                    strokeWidth={54}
                    strokeLinecap="round"
                />
                {[
                    [520, 728, 0],
                    [735, 505, 0.5],
                    [945, 432, 1],
                    [1105, 312, 1.5],
                ].map(([x, y, d]) => (
                    <motion.g
                        key={x}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: d }}
                    >
                        <rect
                            x={x - 56}
                            y={y - 24}
                            width={112}
                            height={42}
                            rx={8}
                            fill="#ffb347"
                            stroke="#e2571c"
                            strokeWidth={7}
                        />
                    </motion.g>
                ))}
                <SvgKort x={290} y={640} b={300} linjer={['Kelterne']} farge="#7a3a1c" str={46} />
                <Vis vis forsinkelse={1.6}>
                    <SvgKort
                        x={1330}
                        y={210}
                        b={300}
                        linjer={['Norden']}
                        farge="#1d4e89"
                        str={46}
                    />
                    <SvgKort
                        x={1220}
                        y={700}
                        b={480}
                        linjer={['Trolig denne veien']}
                        farge="#475569"
                        str={42}
                    />
                </Vis>
            </Vis>
            <Vis vis={beat === 2}>
                <g transform="translate(800 700) scale(1.15)">
                    <Ambolt />
                </g>
                {'JERN'.split('').map((b, i) => (
                    <motion.g
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + i * 0.45, duration: 0.3 }}
                    >
                        <Glod x={440 + i * 240} y={590} str={270}>
                            {b}
                        </Glod>
                    </motion.g>
                ))}
                <Vis vis forsinkelse={2}>
                    <SvgKort
                        x={800}
                        y={230}
                        b={560}
                        linjer={['Trolig fra keltisk']}
                        farge="#7a3a1c"
                        str={44}
                    />
                </Vis>
            </Vis>
            <Vis vis={beat === 3}>
                <Glod x={440} y={420} str={190}>
                    JERN
                </Glod>
                <motion.text
                    x={1045}
                    y={420}
                    textAnchor="middle"
                    fontSize={190}
                    fontWeight={900}
                    letterSpacing={11}
                    fill="#e5e7eb"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    BANE
                </motion.text>
                {/* Skinner og et tog */}
                {Array.from({ length: 17 }, (_, i) => (
                    <rect
                        key={i}
                        x={40 + i * 92}
                        y={760}
                        width={44}
                        height={36}
                        rx={5}
                        fill="#6b4423"
                    />
                ))}
                <rect x={0} y={744} width={1600} height={18} fill="#b8c0ca" />
                <motion.g
                    initial={{ x: -900 }}
                    animate={{ x: 0 }}
                    transition={{ duration: 2.4, ease: 'easeOut' }}
                >
                    {[180, 640].map((x) => (
                        <g key={x}>
                            <rect
                                x={x}
                                y={560}
                                width={440}
                                height={160}
                                rx={20}
                                fill="#c0392b"
                                stroke="#7f1d1d"
                                strokeWidth={6}
                            />
                            {[0, 1, 2, 3].map((n) => (
                                <rect
                                    key={n}
                                    x={x + 30 + n * 100}
                                    y={592}
                                    width={76}
                                    height={60}
                                    rx={8}
                                    fill="#dbeafe"
                                />
                            ))}
                            <circle cx={x + 90} cy={724} r={24} fill="#1f2937" />
                            <circle cx={x + 350} cy={724} r={24} fill="#1f2937" />
                        </g>
                    ))}
                    <path
                        d="M1100,560 L1290,560 Q1400,590 1420,720 L1100,720 Z"
                        fill="#c0392b"
                        stroke="#7f1d1d"
                        strokeWidth={6}
                    />
                    <path d="M1230,590 L1290,590 Q1345,610 1360,652 L1230,652 Z" fill="#dbeafe" />
                    <circle cx={1180} cy={724} r={24} fill="#1f2937" />
                    <circle cx={1340} cy={724} r={24} fill="#1f2937" />
                </motion.g>
            </Vis>
        </Tegning>
    );
}
