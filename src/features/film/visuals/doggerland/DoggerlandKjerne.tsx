import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { SvgKort, Tegning, Tittel, Vis } from './felles';

/**
 * Den gamle forklaringen mot sporene: først bølgen over landet, så borekjernen som trekkes opp
 * fra havbunnen, kysten der bølgen slo inn og landet kom seg igjen, og til slutt lagene samlet.
 */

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
    if (beat === 2) return <Kysten />;
    /** Kjernen står til høyre for skipet i beat 1. */
    const x = beat === 1 ? 960 : 740;
    return (
        <Tegning bakgrunn="linear-gradient(#24303f, #151c26)">
            {beat === 1 && <Boreskip />}
            <Tittel
                tekst={beat === 1 ? 'En borekjerne fra havbunnen' : 'Havet tok resten'}
                farge={LYS}
            />
            <motion.g
                initial={{ y: beat === 1 ? 720 : 0 }}
                animate={{ y: 0 }}
                transition={{ duration: 2.6, delay: beat === 1 ? 1 : 0, ease: 'easeOut' }}
            >
                {LAG.map((l) => (
                    <g key={l.navn}>
                        <rect
                            x={x - B / 2}
                            y={l.y}
                            width={B}
                            height={l.h}
                            fill={l.farge}
                            opacity={beat >= l.fra ? 1 : 0.55}
                        />
                        {Array.from({ length: Math.round(l.h / 16) }, (_, i) => (
                            <circle
                                key={i}
                                cx={x - 74 + ((i * 61) % 150)}
                                cy={l.y + 10 + i * 15}
                                r={4 + (i % 3)}
                                fill="#00000040"
                            />
                        ))}
                    </g>
                ))}
                <rect
                    x={x - B / 2}
                    y={186}
                    width={B}
                    height={638}
                    rx={26}
                    fill="none"
                    stroke="#dbe5ee"
                    strokeWidth={12}
                />
                <rect
                    x={x - B / 2 + 20}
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
                    forsinkelse={beat === 1 ? 3.2 : 0.4}
                >
                    <line
                        x1={x + B / 2 + 8}
                        x2={x + 180}
                        y1={l.y + l.h / 2}
                        y2={l.y + l.h / 2}
                        stroke={LYS}
                        strokeWidth={6}
                    />
                    <text
                        x={x + 200}
                        y={l.y + l.h / 2 + 14}
                        fontSize={42}
                        fontWeight={beat === l.fra ? 800 : 600}
                        fill={beat === l.fra ? '#ffd98a' : LYS}
                    >
                        {l.navn}
                    </text>
                </Vis>
            ))}
            {beat === 3 && <SisteRest />}
            <text x={1570} y={872} textAnchor="end" fontSize={28} fontWeight={600} fill="#cbd5e1">
                Forenklet tegning
            </text>
        </Tegning>
    );
}

/** Den siste resten av landet, og havet som fortsetter å stige over den. */
function SisteRest() {
    return (
        <g>
            <defs>
                <clipPath id="dogger-siste-rest">
                    <rect x={50} y={190} width={500} height={630} rx={20} />
                </clipPath>
            </defs>
            <g clipPath="url(#dogger-siste-rest)">
                <rect x={50} y={190} width={500} height={630} fill="#bcd6e2" />
                <path
                    d="M 50 730 Q 180 720 240 620 Q 300 560 370 620 Q 430 720 550 730 V 820 H 50 Z"
                    fill="#7fa650"
                />
                <path
                    d="M 50 754 Q 190 744 250 644 Q 300 590 360 644 Q 420 744 550 754 V 820 H 50 Z"
                    fill="#a5814f"
                />
                {[262, 306, 350].map((x, i) => (
                    <g key={x} transform={`translate(${x} ${i === 1 ? 594 : 606})`}>
                        <rect x={-4} y={-28} width={8} height={30} fill="#5d4026" />
                        <path d="M -18 -20 L 0 -68 L 18 -20 Z" fill="#3f6b45" />
                    </g>
                ))}
                <motion.rect
                    x={50}
                    width={500}
                    fill="#2f7f9b"
                    opacity={0.78}
                    initial={{ y: 690, height: 130 }}
                    animate={{ y: 500, height: 320 }}
                    transition={{ duration: 5, delay: 0.3, ease: 'linear' }}
                />
                <path
                    d="M 480 690 V 530 M 456 558 L 480 526 L 504 558"
                    fill="none"
                    stroke="#fffdf7"
                    strokeWidth={10}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <text
                    x={300}
                    y={270}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill="#12324a"
                >
                    Havet stiger sakte
                </text>
            </g>
        </g>
    );
}

/** Skipet som borer: røret går gjennom vannet og ned i lagene på havbunnen. */
function Boreskip() {
    return (
        <g>
            <rect x={60} y={150} width={640} height={690} rx={20} fill="#bcd6e2" />
            <rect x={60} y={330} width={640} height={250} fill="#2f7f9b" />
            <path
                d="M 60 580 H 700 V 820 Q 700 840 680 840 H 80 Q 60 840 60 820 Z"
                fill="#7d98a3"
            />
            <rect x={60} y={645} width={640} height={55} fill="#5f6b34" />
            <rect x={60} y={700} width={640} height={28} fill="#d9b36c" />
            <path
                d="M 60 728 H 700 V 820 Q 700 840 680 840 H 80 Q 60 840 60 820 Z"
                fill="#4a3524"
            />
            <rect
                x={372}
                y={200}
                width={16}
                height={600}
                fill="#dbe5ee"
                stroke="#24303f"
                strokeWidth={3}
            />
            {/* Biten som trekkes opp gjennom røret */}
            <motion.rect
                x={366}
                width={28}
                height={150}
                rx={6}
                fill="#d9b36c"
                stroke="#24303f"
                strokeWidth={4}
                initial={{ y: 650 }}
                animate={{ y: 390 }}
                transition={{ duration: 2.4, delay: 0.3 }}
            />
            <path
                d="M 180 290 H 590 L 550 362 H 220 Z"
                fill="#b4432c"
                stroke="#24303f"
                strokeWidth={5}
            />
            <rect
                x={220}
                y={222}
                width={100}
                height={68}
                fill="#f3efe4"
                stroke="#24303f"
                strokeWidth={5}
            />
            <rect x={236} y={238} width={66} height={22} fill="#26394a" />
            <path
                d="M 335 290 L 372 176 H 388 L 425 290 M 350 244 H 410"
                fill="none"
                stroke="#d8a02f"
                strokeWidth={10}
                strokeLinejoin="round"
            />
        </g>
    );
}

/** Piksler per meter i kystsnittet. */
const M = 46;
const FLATE = 640;

/** Britisk kyst: bølgen på fire meter slår inn og trekker seg tilbake, og så vokser det igjen. */
function Kysten() {
    return (
        <Tegning bakgrunn="linear-gradient(#bfd9e4, #eef3ea 70%)">
            <Tittel tekst="Etter bølgen" farge="#12324a" />
            <path d="M 0 760 L 520 700 L 760 600 L 1600 545 V 900 H 0 Z" fill="#a5814f" />
            <path d="M 700 625 L 760 600 L 1600 545 V 572 L 764 628 L 712 650 Z" fill="#7fa650" />
            {/* Sanda bølgen la igjen */}
            <motion.path
                d="M 690 628 L 760 598 L 1250 566 L 1250 578 L 764 612 L 700 640 Z"
                fill="#e6c57e"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 0.8 }}
            />
            {[
                [900, 1],
                [1010, 0.8],
                [1120, 1.15],
                [1230, 0.9],
                [1350, 1.1],
                [1480, 1],
            ].map(([x, s], i) => (
                <g key={x} transform={`translate(${x} ${590 - (x - 764) * 0.0655 + 4})`}>
                    <motion.g
                        style={{ originX: '50%', originY: '100%' }}
                        initial={{ scale: 0 }}
                        animate={{ scale: s }}
                        transition={{ delay: 3 + i * 0.25, duration: 1.4 }}
                    >
                        <rect x={-7} y={-90} width={14} height={90} fill="#5d4026" />
                        <path d="M -52 -56 L 0 -205 L 52 -56 Z" fill="#3f6b45" />
                    </motion.g>
                </g>
            ))}
            {/* Bølgen: inn over kanten, og ut igjen */}
            <motion.path
                d={`M -900 900 V ${FLATE - 4 * M} C 100 ${FLATE - 4 * M} 420 ${FLATE - 4 * M} 520 ${FLATE - 4 * M} C 640 ${FLATE - 4 * M} 690 ${FLATE - 90} 660 ${FLATE - 40} C 700 ${FLATE - 10} 760 ${FLATE} 800 ${FLATE + 20} L 520 720 L 0 900 Z`}
                fill="#2f7f9b"
                initial={{ x: -700, opacity: 0.95 }}
                animate={{ x: [-700, 0, -900], opacity: [0.95, 0.95, 0] }}
                transition={{ duration: 3.4, times: [0, 0.5, 1] }}
            />
            <path d={`M 0 ${FLATE} H 664 L 520 702 L 0 762 Z`} fill="#2f7f9b" />
            {/* Fire meter, med et menneske på 1,7 meter ved siden av */}
            <path
                d={`M 0 ${FLATE - 4 * M} H 640`}
                stroke="#7c2d12"
                strokeWidth={6}
                strokeDasharray="18 12"
            />
            <path
                d={`M 560 ${FLATE} V ${FLATE - 4 * M} M 536 ${FLATE} H 584 M 536 ${FLATE - 4 * M} H 584`}
                stroke="#7c2d12"
                strokeWidth={8}
            />
            <SvgKort
                x={330}
                y={310}
                b={560}
                linjer={['Britisk fastland: bølgen var', 'sjelden høyere enn 4 meter']}
                str={36}
                farge="#7c2d12"
            />
            <text
                x={530}
                y={FLATE - 2 * M + 14}
                textAnchor="end"
                fontSize={44}
                fontWeight={800}
                fill="#7c2d12"
            >
                4 meter
            </text>
            <Vis vis forsinkelse={3.2}>
                <g transform="translate(790 598)">
                    <circle
                        cx={0}
                        cy={-1.7 * M + 11}
                        r={11}
                        fill="#e0b08a"
                        stroke="#3b2716"
                        strokeWidth={3}
                    />
                    <path
                        d={`M -14 -18 L -9 ${-1.7 * M + 24} H 9 L 14 -18 Z`}
                        fill="#8a6238"
                        stroke="#3b2716"
                        strokeWidth={3}
                    />
                    <path d="M -6 -18 V 0 M 6 -18 V 0" stroke="#3b2716" strokeWidth={6} />
                </g>
            </Vis>
            <Vis vis forsinkelse={3.4}>
                <SvgKort
                    x={1220}
                    y={250}
                    b={620}
                    linjer={['Landskapet kom seg igjen']}
                    str={42}
                    farge="#2f4a16"
                />
            </Vis>
            <text x={1570} y={872} textAnchor="end" fontSize={28} fontWeight={600} fill="#fdf6e3">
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
