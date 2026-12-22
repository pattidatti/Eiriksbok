import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Overskrift } from '../../stil/Plakat';

/**
 * Tre milepæler på en snødekt vidde: sameloven (1987), sameparagrafen i Grunnloven (1988) og
 * Sametinget (1989). Hver reiser seg når stemmen sier den.
 */

const SKRIFT = 'Georgia, "Times New Roman", serif';
const X = [310, 800, 1290];

function Reis({ vis, children }: { vis: boolean; children: React.ReactNode }) {
    if (!vis) return null;
    return (
        <motion.g
            initial={{ opacity: 0, y: 90 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }}
        >
            {children}
        </motion.g>
    );
}

function Merke({
    x,
    aar,
    linjer,
    vis,
}: {
    x: number;
    aar: string;
    linjer: string[];
    vis: boolean;
}) {
    return (
        <g>
            <circle
                cx={x}
                cy={632}
                r={vis ? 20 : 13}
                fill={vis ? '#e8b54a' : '#7d8fae'}
                stroke="#ffffff"
                strokeWidth={5}
            />
            <text
                x={x}
                y={704}
                fontSize={52}
                fontWeight={900}
                textAnchor="middle"
                fill={vis ? '#0f172a' : '#56657f'}
                fontFamily="Inter, sans-serif"
            >
                {aar}
            </text>
            {vis &&
                linjer.map((l, i) => (
                    <motion.text
                        key={l}
                        x={x}
                        y={764 + i * 48}
                        fontSize={i === 0 ? 42 : 36}
                        fontWeight={i === 0 ? 800 : 600}
                        textAnchor="middle"
                        fill={i === 0 ? '#0f172a' : '#334155'}
                        fontFamily="Inter, sans-serif"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 + i * 0.2 }}
                    >
                        {l}
                    </motion.text>
                ))}
        </g>
    );
}

export function SamerettTre({ beat }: VisualProps) {
    const tittel = ['1987: sameloven', '1988: en paragraf i Grunnloven', '1989: Sametinget åpner'][
        Math.min(beat, 2)
    ];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#22375f' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <linearGradient id="samerett-himmel" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#1d2f58" />
                        <stop offset="0.45" stopColor="#5d7fae" />
                        <stop offset="0.68" stopColor="#f3c7a0" />
                    </linearGradient>
                    <linearGradient id="samerett-sno" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#ffffff" />
                        <stop offset="1" stopColor="#d5e1ee" />
                    </linearGradient>
                </defs>
                <rect width={1600} height={900} fill="url(#samerett-himmel)" />
                <path
                    d="M 0 560 C 200 470 380 500 560 530 S 980 440 1180 500 S 1480 500 1600 470 V 900 H 0 Z"
                    fill="#a9bedb"
                />
                <path
                    d="M 0 600 C 300 550 620 590 860 575 S 1360 560 1600 590 V 900 H 0 Z"
                    fill="url(#samerett-sno)"
                />
                <line
                    x1={100}
                    y1={632}
                    x2={1500}
                    y2={632}
                    stroke="#8fa0bd"
                    strokeWidth={8}
                    strokeLinecap="round"
                />

                <Reis vis>
                    <Lovbok x={X[0]} />
                </Reis>
                <Reis vis={beat >= 1}>
                    <Grunnlov x={X[1]} />
                </Reis>
                <Reis vis={beat >= 2}>
                    <Ting x={X[2]} />
                </Reis>

                <Merke x={X[0]} aar="1987" linjer={['Sameloven', 'et eget folkevalgt organ']} vis />
                <Merke
                    x={X[1]}
                    aar="1988"
                    linjer={['Grunnloven', 'en paragraf om samene', '(i dag § 108)']}
                    vis={beat >= 1}
                />
                <Merke
                    x={X[2]}
                    aar="1989"
                    linjer={['Sametinget', 'kong Olav åpner det', 'i Karasjok']}
                    vis={beat >= 2}
                />
            </svg>
            <Overskrift tekst={tittel} />
        </div>
    );
}

function Lovbok({ x }: { x: number }) {
    return (
        <g transform={`translate(${x} 0)`}>
            <ellipse cx={8} cy={606} rx={170} ry={16} fill="#8ba0bf" opacity={0.6} />
            <path
                d="M -130 230 L 122 230 L 142 250 L 142 604 L -110 604 L -130 584 Z"
                fill="#efe6d2"
            />
            <rect x={-130} y={230} width={252} height={354} rx={8} fill="#2450a4" />
            <rect x={-130} y={230} width={26} height={354} fill="#1b3d80" />
            <rect
                x={-86}
                y={264}
                width={186}
                height={286}
                fill="none"
                stroke="#e8b54a"
                strokeWidth={4}
            />
            <text
                x={7}
                y={400}
                fontSize={44}
                fontWeight={700}
                textAnchor="middle"
                fill="#fdf6e3"
                fontFamily={SKRIFT}
            >
                Same-
            </text>
            <text
                x={7}
                y={450}
                fontSize={44}
                fontWeight={700}
                textAnchor="middle"
                fill="#fdf6e3"
                fontFamily={SKRIFT}
            >
                loven
            </text>
        </g>
    );
}

function Grunnlov({ x }: { x: number }) {
    return (
        <g transform={`translate(${x} 0)`}>
            <ellipse cx={0} cy={606} rx={180} ry={16} fill="#8ba0bf" opacity={0.6} />
            <rect
                x={-150}
                y={216}
                width={300}
                height={386}
                fill="#f7ecd0"
                stroke="#c9ab6c"
                strokeWidth={4}
            />
            <rect x={-166} y={204} width={332} height={24} rx={12} fill="#a8772f" />
            <rect x={-166} y={590} width={332} height={24} rx={12} fill="#a8772f" />
            <text
                x={0}
                y={288}
                fontSize={44}
                fontWeight={700}
                textAnchor="middle"
                fill="#5b3a12"
                fontFamily={SKRIFT}
            >
                Grunnloven
            </text>
            {[322, 346, 520, 544].map((y, i) => (
                <rect key={y} x={-112} y={y} width={i % 2 ? 180 : 224} height={8} fill="#cdb98c" />
            ))}
            <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.8 }}
            >
                <rect
                    x={-124}
                    y={376}
                    width={248}
                    height={122}
                    rx={10}
                    fill="#ffe08a"
                    stroke="#e8b54a"
                    strokeWidth={4}
                />
                <text
                    x={0}
                    y={456}
                    fontSize={56}
                    fontWeight={800}
                    textAnchor="middle"
                    fill="#5b3a12"
                    fontFamily={SKRIFT}
                >
                    § 110a
                </text>
            </motion.g>
        </g>
    );
}

/** Åpningen av Sametinget: en talerstol. Ikke bygget, for det sto ferdig først i 2000. */
function Ting({ x }: { x: number }) {
    return (
        <g transform={`translate(${x} 0)`}>
            <ellipse cx={0} cy={606} rx={190} ry={16} fill="#8ba0bf" opacity={0.6} />
            <path
                d="M -70 380 L 70 380 L 54 600 L -54 600 Z"
                fill="#9c6b3d"
                stroke="#6f4a27"
                strokeWidth={4}
            />
            <rect x={-88} y={358} width={176} height={28} rx={6} fill="#b98451" />
            <path
                d="M 20 358 C 20 320 34 306 42 296"
                stroke="#1e293b"
                strokeWidth={7}
                fill="none"
                strokeLinecap="round"
            />
            <circle cx={44} cy={290} r={13} fill="#1e293b" />
            {[-160, 160].map((s) => (
                <g key={s}>
                    <rect x={s - 6} y={470} width={12} height={132} fill="#d8a531" />
                    <circle cx={s} cy={464} r={13} fill="#e8b54a" />
                </g>
            ))}
            <path
                d="M -160 486 C -130 536 -90 536 -62 500 M 62 500 C 90 536 130 536 160 486"
                stroke="#c62828"
                strokeWidth={11}
                fill="none"
            />
            <rect x={-54} y={430} width={108} height={64} rx={6} fill="#fdf6e3" />
            {/* Kongekrone: det var kong Olav som åpnet tinget. */}
            <path
                d="M -30 484 L -36 446 L -17 464 L 0 438 L 17 464 L 36 446 L 30 484 Z"
                fill="#e8b54a"
                stroke="#8a6414"
                strokeWidth={3}
                strokeLinejoin="round"
            />
        </g>
    );
}
