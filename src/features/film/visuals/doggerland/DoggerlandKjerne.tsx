import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/**
 * Den gamle forklaringen mot sporene: først bølgen over landet, så borekjernen som trekkes opp
 * og leses lag for lag.
 */

const X = 640;
const B = 190;
const LYS = '#fdf6e3';

/** Lagene fra bunnen og opp. */
const LAG = [
    { y: 640, h: 180, farge: '#4a3524', navn: 'Land før bølgen', fra: 1 },
    { y: 560, h: 80, farge: '#d9b36c', navn: 'Sand fra bølgen', fra: 1 },
    { y: 390, h: 170, farge: '#5f6b34', navn: 'Landskapet kom seg igjen', fra: 2 },
    { y: 190, h: 200, farge: '#7d98a3', navn: 'Havbunn: havet tok over', fra: 3 },
];

export function DoggerlandKjerne({ beat }: VisualProps) {
    if (beat === 0) return <GammelTeori />;
    return (
        <Tegning bakgrunn="linear-gradient(#24303f, #151c26)">
            <Tittel
                tekst={
                    ['', 'En borekjerne fra havbunnen', 'Etter bølgen', 'Havet tok resten'][beat]
                }
                farge={LYS}
            />
            <motion.g
                initial={{ y: beat === 1 ? 640 : 0 }}
                animate={{ y: 0 }}
                transition={{ duration: 2.4, ease: 'easeOut' }}
            >
                {LAG.map((l) => (
                    <g key={l.navn}>
                        <rect
                            x={X - B / 2}
                            y={l.y}
                            width={B}
                            height={l.h}
                            fill={l.farge}
                            opacity={beat >= l.fra ? 1 : 0.55}
                        />
                        {Array.from({ length: Math.round(l.h / 16) }, (_, i) => (
                            <circle
                                key={i}
                                cx={X - 74 + ((i * 61) % 150)}
                                cy={l.y + 10 + i * 15}
                                r={4 + (i % 3)}
                                fill="#00000040"
                            />
                        ))}
                    </g>
                ))}
                <rect
                    x={X - B / 2}
                    y={186}
                    width={B}
                    height={638}
                    rx={26}
                    fill="none"
                    stroke="#dbe5ee"
                    strokeWidth={12}
                />
                <rect
                    x={X - B / 2 + 20}
                    y={210}
                    width={20}
                    height={590}
                    rx={10}
                    fill="#ffffff"
                    opacity={0.25}
                />
            </motion.g>
            {LAG.map((l) => (
                <Vis
                    key={`${l.navn}${beat >= l.fra}`}
                    vis={beat >= l.fra}
                    forsinkelse={beat === 1 ? 2.2 : 0.4}
                >
                    <line
                        x1={X + B / 2 + 8}
                        x2={X + 180}
                        y1={l.y + l.h / 2}
                        y2={l.y + l.h / 2}
                        stroke={LYS}
                        strokeWidth={6}
                    />
                    <text
                        x={X + 200}
                        y={l.y + l.h / 2 + 14}
                        fontSize={42}
                        fontWeight={beat === l.fra ? 800 : 600}
                        fill={beat === l.fra ? '#ffd98a' : LYS}
                    >
                        {l.navn}
                    </text>
                </Vis>
            ))}
            <Vis vis={beat === 2}>
                <SvgKort
                    x={1270}
                    y={230}
                    b={520}
                    linjer={['Britisk fastland: bølgen var', 'sjelden høyere enn 4 meter']}
                    str={34}
                    farge="#7c2d12"
                />
            </Vis>
            <text x={280} y={230} textAnchor="middle" fontSize={34} fontWeight={700} fill="#cbd5e1">
                Yngst
            </text>
            <path
                d="M 280 760 V 270 M 252 310 L 280 262 L 308 310"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth={8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <text x={280} y={816} textAnchor="middle" fontSize={34} fontWeight={700} fill="#cbd5e1">
                Eldst
            </text>
            <text x={1570} y={872} textAnchor="end" fontSize={28} fontWeight={600} fill="#cbd5e1">
                Forenklet tegning
            </text>
        </Tegning>
    );
}

/** Slik mange trodde det gikk: én kjempebølge over landet. */
function GammelTeori() {
    return (
        <Tegning bakgrunn="linear-gradient(#c9b79a, #efe3c8)">
            <path d="M 620 720 Q 1100 640 1600 690 V 900 H 620 Z" fill="#7fa650" />
            {[900, 1010, 1160, 1290, 1420, 1520].map((x, i) => (
                <g key={x} transform={`translate(${x} ${i % 2 ? 684 : 694})`}>
                    <rect x={-6} y={-70} width={12} height={70} fill="#5d4026" />
                    <path d="M -36 -52 L 0 -150 L 36 -52 Z" fill="#3f6b45" />
                </g>
            ))}
            <motion.g
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                transition={{ duration: 3, ease: 'easeOut' }}
            >
                <path
                    d="M -400 900 V 420 C 100 420 330 330 520 250 C 680 190 810 250 800 380 C 760 310 670 320 660 420 C 650 560 720 700 800 900 Z"
                    fill="#2f7f9b"
                    stroke="#fffdf7"
                    strokeWidth={12}
                    strokeLinejoin="round"
                />
                <path
                    d="M 60 560 C 300 540 440 440 560 350 M 120 700 C 340 680 470 580 580 480"
                    fill="none"
                    stroke="#a9d6e2"
                    strokeWidth={10}
                    strokeLinecap="round"
                />
            </motion.g>
            <SvgKort
                x={1180}
                y={300}
                b={640}
                linjer={['Den gamle forklaringen:', 'Tok bølgen alt?']}
                farge="#7f1d1d"
                str={46}
            />
            <Tittel tekst="En god historie" farge="#3b2716" />
        </Tegning>
    );
}
