import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Regnskapet etter Alta: elva som ble demmet opp til venstre, og bunken av lover til høyre. Til
 * slutt endringen i Grunnloven i 2023, og de to målene som støter mot hverandre.
 */

const SKRIFT = 'Georgia, "Times New Roman", serif';

const BOKER = [
    { aar: '1987', navn: 'Sameloven', farge: '#2450a4', b: 560 },
    { aar: '1988', navn: 'Paragraf i Grunnloven', farge: '#a8772f', b: 680 },
    { aar: '1989', navn: 'Sametinget', farge: '#0f766e', b: 550 },
    { aar: '2005', navn: 'Finnmarksloven', farge: '#6d3f86', b: 600 },
];

function Tekst({
    x,
    y,
    fs,
    children,
    farge = '#0f172a',
    vekt = 800,
    skrift = 'Inter, sans-serif',
}: {
    x: number;
    y: number;
    fs: number;
    children: string;
    farge?: string;
    vekt?: number;
    skrift?: string;
}) {
    return (
        <text
            x={x}
            y={y}
            fontSize={fs}
            fontWeight={vekt}
            textAnchor="middle"
            fill={farge}
            fontFamily={skrift}
        >
            {children}
        </text>
    );
}

/** Elva sett ovenfra: bred og blå øverst, stengt av dammen, nesten tom nedenfor. */
function Elva() {
    return (
        <g>
            <rect x={60} y={170} width={640} height={600} rx={24} fill="#8da866" />
            <clipPath id="samerett-elv">
                <rect x={60} y={170} width={640} height={600} rx={24} />
            </clipPath>
            <g clipPath="url(#samerett-elv)">
                <path
                    d="M 330 160 C 280 300 430 380 380 470 C 340 560 470 640 420 790"
                    stroke="#b9a988"
                    strokeWidth={92}
                    fill="none"
                />
                <path
                    d="M 330 160 C 280 300 430 380 380 470 C 340 560 470 640 420 790"
                    stroke="#3d86b8"
                    strokeWidth={66}
                    fill="none"
                />
                <motion.path
                    d="M 150 160 C 130 300 200 440 300 468 L 470 468 C 590 420 590 280 540 160 Z"
                    fill="#3d86b8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1.8, delay: 0.5 }}
                />
                <path
                    d="M 250 492 Q 385 420 520 492 L 520 524 Q 385 452 250 524 Z"
                    fill="#dedbd2"
                    stroke="#8b877c"
                    strokeWidth={5}
                />
            </g>
        </g>
    );
}

function Boker({ vis }: { vis: boolean }) {
    return (
        <g>
            <rect x={840} y={748} width={700} height={22} rx={8} fill="#7a5230" />
            {vis &&
                BOKER.map((b, i) => (
                    <motion.g
                        key={b.navn}
                        initial={{ opacity: 0, y: -160 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + i * 0.7, duration: 0.6, ease: 'easeOut' }}
                    >
                        <rect
                            x={1190 - b.b / 2}
                            y={648 - i * 108}
                            width={b.b}
                            height={98}
                            rx={10}
                            fill={b.farge}
                        />
                        <rect
                            x={1190 - b.b / 2 + 24}
                            y={648 - i * 108}
                            width={9}
                            height={98}
                            fill="#e8b54a"
                        />
                        <Tekst x={1200} y={711 - i * 108} fs={42} farge="#ffffff">
                            {`${b.aar}  ${b.navn}`}
                        </Tekst>
                    </motion.g>
                ))}
            {vis && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 3.4 }}
                >
                    <rect
                        x={870}
                        y={196}
                        width={640}
                        height={104}
                        rx={16}
                        fill="#fff4d6"
                        stroke="#e8b54a"
                        strokeWidth={6}
                    />
                    <Tekst x={1190} y={262} fs={42}>
                        2021: seier i Fosen-saken
                    </Tekst>
                </motion.g>
            )}
        </g>
    );
}

export function SamerettRegnskap({ beat }: VisualProps) {
    return (
        <div
            className="absolute inset-0 overflow-hidden"
            style={{ background: beat === 2 ? '#3d2c1c' : '#f2ead9' }}
        >
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {beat <= 1 && (
                    <>
                        <Tekst x={380} y={118} fs={60}>
                            Elva
                        </Tekst>
                        <Tekst x={1190} y={118} fs={60}>
                            {beat === 0 ? 'Og på den andre siden?' : 'Rettighetene'}
                        </Tekst>
                        <Elva />
                        <Boker vis={beat === 1} />
                        <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.2 }}
                        >
                            <Tekst x={380} y={850} fs={56} farge="#b91c1c">
                                Tapt
                            </Tekst>
                        </motion.g>
                        {beat === 1 && (
                            <motion.g
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 3.8 }}
                            >
                                <Tekst x={1190} y={850} fs={56} farge="#0f766e">
                                    Vunnet etter aksjonen
                                </Tekst>
                            </motion.g>
                        )}
                    </>
                )}
                {beat === 2 && <Paragraf />}
                {beat >= 3 && <ToMal />}
            </svg>
        </div>
    );
}

function Paragraf() {
    return (
        <g>
            <rect
                x={210}
                y={70}
                width={1180}
                height={760}
                fill="#f7ecd0"
                stroke="#c9ab6c"
                strokeWidth={6}
            />
            <Tekst x={800} y={176} fs={70} farge="#5b3a12" skrift={SKRIFT}>
                Grunnloven § 108 (først § 110a)
            </Tekst>
            <line x1={420} y1={212} x2={1180} y2={212} stroke="#c9ab6c" strokeWidth={4} />
            <Tekst x={800} y={296} fs={42} farge="#6b5433" vekt={600}>
                Før
            </Tekst>
            <Tekst x={800} y={366} fs={56} farge="#6b5433" vekt={600} skrift={SKRIFT}>
                den samiske folkegruppe
            </Tekst>
            <path
                d="M 800 408 V 470 M 776 448 L 800 474 L 824 448"
                stroke="#a8772f"
                strokeWidth={9}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.8 }}
            >
                <rect
                    x={330}
                    y={502}
                    width={940}
                    height={270}
                    rx={18}
                    fill="#ffe08a"
                    stroke="#e8b54a"
                    strokeWidth={6}
                />
                <Tekst x={800} y={562} fs={42} farge="#5b3a12" vekt={700}>
                    Fra 2023
                </Tekst>
                <Tekst x={800} y={650} fs={78} farge="#7f1d1d" skrift={SKRIFT}>
                    det samiske folk,
                </Tekst>
                <Tekst x={800} y={738} fs={78} farge="#7f1d1d" skrift={SKRIFT}>
                    som urfolk
                </Tekst>
            </motion.g>
        </g>
    );
}

/** Samme vidde, to ønsker: turbiner fra høyre og rein fra venstre. */
function ToMal() {
    return (
        <g>
            <rect width={1600} height={900} fill="#bcd6ea" />
            <path
                d="M 0 560 C 300 430 560 500 800 470 S 1300 400 1600 500 V 900 H 0 Z"
                fill="#eaf1f7"
            />
            <path d="M 0 690 C 400 620 900 700 1600 640 V 900 H 0 Z" fill="#f8fbfd" />
            {/* Vannet: en elv gjennom vidda. */}
            <path
                d="M 820 474 C 900 560 700 600 780 680 C 830 740 1200 740 1260 900 H 1440 C 1420 730 960 720 900 660 C 850 610 980 560 850 470 Z"
                fill="#3d86b8"
            />
            {[960, 1180, 1400].map((x, i) => (
                <motion.g
                    key={x}
                    initial={{ opacity: 0, x: 200 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.2, delay: 0.3 + i * 0.3 }}
                >
                    <path
                        d={`M ${x - 9} 650 L ${x - 4} 330 H ${x + 4} L ${x + 9} 650 Z`}
                        fill="#ffffff"
                        stroke="#8b9aad"
                        strokeWidth={3}
                    />
                    {[20, 140, 260].map((v) => (
                        <path
                            key={v}
                            d={`M ${x} 330 l -9 -30 L ${x} 190 l 9 110 Z`}
                            transform={`rotate(${v + i * 25} ${x} 330)`}
                            fill="#ffffff"
                            stroke="#8b9aad"
                            strokeWidth={3}
                        />
                    ))}
                </motion.g>
            ))}
            {[
                [250, 640, 1.15],
                [480, 600, 0.9],
                [600, 680, 1.25],
            ].map(([x, y, s], i) => (
                <motion.g
                    key={i}
                    initial={{ opacity: 0, x: -200 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.2, delay: 0.3 + i * 0.3 }}
                >
                    <Rein x={x} y={y} s={s} />
                </motion.g>
            ))}
            <Tekst x={420} y={170} fs={58}>
                Samisk reindrift
            </Tekst>
            <Tekst x={1180} y={130} fs={58}>
                Fornybar energi
            </Tekst>
            <rect x={480} y={764} width={640} height={92} rx={20} fill="#0f172a" />
            <Tekst x={800} y={826} fs={46} farge="#ffffff">
                Ofte de samme områdene
            </Tekst>
        </g>
    );
}

function Rein({ x, y, s }: { x: number; y: number; s: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            {[-46, -30, 34, 50].map((b) => (
                <rect key={b} x={b} y={0} width={10} height={72} rx={4} fill="#5b432c" />
            ))}
            <ellipse cx={4} cy={-10} rx={76} ry={36} fill="#8b6a4a" />
            <ellipse cx={-68} cy={-20} rx={12} ry={16} fill="#f4eee2" />
            <path d="M 46 -28 L 82 -84 L 108 -72 L 76 0 Z" fill="#dccfba" />
            <ellipse
                cx={108}
                cy={-84}
                rx={32}
                ry={17}
                transform={`rotate(18 108 -84)`}
                fill="#7a5a3c"
            />
            <circle cx={104} cy={-90} r={4} fill="#1e1a16" />
            <g stroke="#a88a5c" strokeWidth={7} fill="none" strokeLinecap="round">
                <path d="M 92 -98 C 70 -130 62 -160 82 -192 M 72 -142 L 48 -156 M 72 -166 L 54 -188" />
                <path d="M 100 -100 C 104 -134 118 -154 140 -170 M 108 -134 L 132 -138" />
            </g>
        </g>
    );
}
