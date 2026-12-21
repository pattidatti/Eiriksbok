import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, H, BLEKK, ROD, BLAA, GRONN, GULL } from './felles2d';

/** Tavla: mørk grønn flate med krittfarger, så den skiller seg fra papiret i de andre 2D-scenene. */
const TAVLE = '#24443a';
const KRITT = '#f8fafc';
const KRITT_GRONN = '#a7f3d0';
const KRITT_ROD = '#fca5a5';
import { Etikett, Figur, Overskrift, Vis } from './SokratesDeler';

/**
 * Sokrates' tanker i 2D. «viseste»: de andre tror de vet, Sokrates vet at han ikke vet.
 * «lykke»: det mange tror gir lykke (penger, makt, berømmelse) mot sjelen. «dygd»: viden er
 * dygd, ingen gjør ondt med vilje, og visdom som den viktigste dygden.
 */

type Modus = 'viseste' | 'lykke' | 'dygd';

const TITLER: Record<Modus, string[]> = {
    viseste: [
        'Sokrates sa: den viseste i Aten',
        'Sokrates: de andre ser ikke sin egen uvitenhet',
        'Sokrates: visste at han ikke visste',
        'Et kjent utsagn knyttet til Sokrates',
    ],
    lykke: [
        'Hvordan lever vi et godt liv?',
        'Sokrates: dypest sett ønsker alle det gode for seg selv',
        'Mange tror: dette gir lykke',
        'Sokrates: ta vare på sjelen',
    ],
    dygd: [
        'Viden er dygd',
        'Vet du hva som er rett ...',
        'Sokrates: ingen gjør ondt med vilje',
        'Etisk intellektualisme',
    ],
};

export function SokratesTavle({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'viseste';
    const tittel = TITLER[modus][Math.min(beat, 3)];
    return (
        <div className="absolute inset-0" style={{ background: '#6b4a2e' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Treramme og tavleflate */}
                <rect x={0} y={0} width={B} height={H} fill="#6b4a2e" />
                <rect x={24} y={20} width={B - 48} height={780} rx={10} fill={TAVLE} />
                <rect
                    x={24}
                    y={20}
                    width={B - 48}
                    height={780}
                    rx={10}
                    fill="none"
                    stroke="#4a3220"
                    strokeWidth={6}
                />
                {/* Krittlista nederst */}
                <rect x={0} y={800} width={B} height={100} fill="#8a6440" />
                <rect x={180} y={812} width={70} height={14} rx={7} fill={KRITT} />
                <rect x={300} y={814} width={44} height={12} rx={6} fill="#fde68a" />
                {modus === 'viseste' && <Viseste beat={beat} />}
                {modus === 'lykke' && <Lykke beat={beat} />}
                {modus === 'dygd' && <Dygd beat={beat} />}
            </svg>
            <Flate>
                <Overskrift tekst={tittel} />
            </Flate>
        </div>
    );
}

/* ------------------------------- Viseste ------------------------------- */

const ANDRE = [
    { x: 230, farge: '#2f5d8a' },
    { x: 500, farge: '#9a3b2e' },
    { x: 1100, farge: '#b7791f' },
    { x: 1370, farge: '#7a5c8e' },
];

function Boble({
    x,
    y,
    tekst,
    farge,
    str = 34,
}: {
    x: number;
    y: number;
    tekst: string;
    farge: string;
    str?: number;
}) {
    return (
        <g>
            <polygon
                points={`${x - 16},${y + 20} ${x + 16},${y + 20} ${x},${y + 56}`}
                fill="#fff"
                stroke={farge}
                strokeWidth={5}
            />
            <Etikett x={x} y={y} tekst={tekst} farge={farge} str={str} />
        </g>
    );
}

function Viseste({ beat }: { beat: number }) {
    return (
        <g>
            {ANDRE.map((a) => (
                <Figur key={a.x} x={a.x} y={800} farge={a.farge} dempet={beat === 0 || beat >= 2} />
            ))}
            <Figur x={800} y={800} sokrates skala={1.15} dempet={beat >= 3} />

            <Vis vis={beat === 0}>
                <Etikett
                    x={800}
                    y={420}
                    tekst="Sokrates sa: jeg er den viseste i Aten"
                    farge={BLAA}
                />
            </Vis>
            <Vis vis={beat === 1}>
                {ANDRE.map((a, i) => (
                    <motion.g
                        key={a.x}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + i * 0.35 }}
                    >
                        <Boble x={a.x} y={470 - (i % 2) * 90} tekst="Jeg vet!" farge={GULL} />
                    </motion.g>
                ))}
            </Vis>
            <Vis vis={beat === 2}>
                <Boble x={800} y={420} tekst="Jeg vet at jeg ikke vet" farge={BLAA} />
                <Etikett
                    x={800}
                    y={260}
                    tekst="Klar over sin egen uvitenhet"
                    str={30}
                    farge={GRONN}
                    tekstFarge={BLEKK}
                    forsinkelse={0.8}
                />
            </Vis>
            <Vis vis={beat >= 3}>
                <rect
                    x={260}
                    y={300}
                    width={1080}
                    height={300}
                    rx={30}
                    fill="#ffffff"
                    stroke={GULL}
                    strokeWidth={6}
                />
                <text
                    x={800}
                    y={420}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    «Det jeg vet, er at
                </text>
                <text
                    x={800}
                    y={500}
                    textAnchor="middle"
                    fontSize={56}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    jeg ingenting vet.»
                </text>
                <text
                    x={800}
                    y={565}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={700}
                    fill={GULL}
                >
                    Sokrates
                </text>
            </Vis>
        </g>
    );
}

/* -------------------------------- Lykke -------------------------------- */

function Lykke({ beat }: { beat: number }) {
    return (
        <g>
            <Figur x={800} y={800} farge="#c2763a" skala={1.3} />
            <Vis vis={beat === 0}>
                <text
                    x={800}
                    y={330}
                    textAnchor="middle"
                    fontSize={110}
                    fontWeight={900}
                    fill={KRITT}
                >
                    ?
                </text>
            </Vis>
            <Vis vis={beat === 1}>
                <motion.path
                    d="M 880 560 Q 1040 430 1130 400"
                    fill="none"
                    stroke={KRITT_GRONN}
                    strokeWidth={10}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1 }}
                />
                <Etikett
                    x={1200}
                    y={330}
                    tekst="Det som er godt for meg"
                    farge={GRONN}
                    forsinkelse={0.7}
                />
            </Vis>
            <Vis vis={beat >= 2}>
                <motion.g
                    initial={false}
                    animate={{ opacity: beat >= 3 ? 0.25 : 1 }}
                    transition={{ duration: 0.8 }}
                >
                    <Mynter x={360} y={560} />
                    <Etikett x={360} y={660} tekst="Penger" farge={GULL} />
                    <Krone x={800} y={260} />
                    <Etikett x={1010} y={250} tekst="Makt" farge={ROD} />
                    <Stjerne x={1240} y={500} />
                    <Etikett x={1240} y={660} tekst="Berømmelse" farge={BLAA} />
                </motion.g>
            </Vis>
            <Vis vis={beat >= 3}>
                <circle cx={800} cy={680} r={70} fill="#fde68a" opacity={0.6}>
                    <animate
                        attributeName="r"
                        values="60;82;60"
                        dur="2.4s"
                        repeatCount="indefinite"
                    />
                </circle>
                <circle cx={800} cy={680} r={34} fill="#facc15" stroke="#b45309" strokeWidth={4} />
                <Etikett x={1180} y={420} tekst="Sjelen" str={52} farge={GRONN} />
                <motion.path
                    d="M 1060 450 Q 920 560 850 650"
                    fill="none"
                    stroke={KRITT_GRONN}
                    strokeWidth={8}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                />
            </Vis>
        </g>
    );
}

function Mynter({ x, y }: { x: number; y: number }) {
    return (
        <g>
            {[0, 1, 2, 3, 4].map((i) => (
                <ellipse
                    key={i}
                    cx={x}
                    cy={y - i * 18}
                    rx={60}
                    ry={18}
                    fill="#facc15"
                    stroke="#a16207"
                    strokeWidth={4}
                />
            ))}
        </g>
    );
}

function Krone({ x, y }: { x: number; y: number }) {
    return (
        <path
            d={`M ${x - 80} ${y + 40} L ${x - 90} ${y - 40} L ${x - 40} ${y} L ${x} ${y - 60} L ${x + 40} ${y} L ${x + 90} ${y - 40} L ${x + 80} ${y + 40} Z`}
            fill="#fbbf24"
            stroke="#92400e"
            strokeWidth={5}
        />
    );
}

function Stjerne({ x, y }: { x: number; y: number }) {
    const pkt = Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 ? 34 : 80;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        return `${x + Math.cos(a) * r},${y + Math.sin(a) * r}`;
    }).join(' ');
    return <polygon points={pkt} fill="#93c5fd" stroke="#1d4ed8" strokeWidth={5} />;
}

/* --------------------------------- Dygd --------------------------------- */

function Pil({ x1, x2, y, farge }: { x1: number; x2: number; y: number; farge: string }) {
    return (
        <g>
            <motion.line
                x1={x1}
                y1={y}
                x2={x2 - 26}
                y2={y}
                stroke={farge}
                strokeWidth={10}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.5, duration: 0.7 }}
            />
            <polygon points={`${x2 - 30},${y - 24} ${x2},${y} ${x2 - 30},${y + 24}`} fill={farge} />
        </g>
    );
}

function Dygd({ beat }: { beat: number }) {
    const demp = (b: number) => (beat > b ? 0.75 : 1);
    return (
        <g>
            <Vis vis={beat === 0}>
                {/* Kunnskap: en åpen bok */}
                <g transform="translate(480, 560)">
                    <path
                        d="M -150 -70 Q -75 -100 0 -70 L 0 90 Q -75 60 -150 90 Z"
                        fill="#ffffff"
                        stroke={BLAA}
                        strokeWidth={6}
                    />
                    <path
                        d="M 150 -70 Q 75 -100 0 -70 L 0 90 Q 75 60 150 90 Z"
                        fill="#ffffff"
                        stroke={BLAA}
                        strokeWidth={6}
                    />
                    {[-30, 0, 30].map((y) => (
                        <g key={y}>
                            <line
                                x1={-125}
                                y1={y}
                                x2={-25}
                                y2={y - 8}
                                stroke="#93c5fd"
                                strokeWidth={6}
                            />
                            <line
                                x1={25}
                                y1={y - 8}
                                x2={125}
                                y2={y}
                                stroke="#93c5fd"
                                strokeWidth={6}
                            />
                        </g>
                    ))}
                </g>
                {/* Et godt menneske: en som hjelper en annen */}
                <Figur x={1040} y={800} farge="#3b82c4" skala={0.9} />
                <Figur x={1220} y={800} farge="#7a5c8e" skala={0.75} />
                <path
                    d="M 1130 640 C 1130 610 1095 605 1095 632 C 1095 655 1130 670 1130 690 C 1130 670 1165 655 1165 632 C 1165 605 1130 610 1130 640 Z"
                    fill={ROD}
                />
            </Vis>
            <motion.g initial={false} animate={{ opacity: demp(0) }}>
                <Etikett x={480} y={230} tekst="Viden = kunnskap" farge={BLAA} />
                <Etikett x={1120} y={230} tekst="Dygd = en god egenskap" farge={GRONN} />
            </motion.g>
            <Vis vis={beat >= 1}>
                <motion.g initial={false} animate={{ opacity: demp(1) }}>
                    <Etikett x={500} y={380} tekst="Vet hva som er rett" farge={GRONN} />
                    <Pil x1={760} x2={990} y={380} farge={KRITT_GRONN} />
                    <Etikett
                        x={1190}
                        y={380}
                        tekst="Gjør det rette"
                        farge={GRONN}
                        forsinkelse={0.9}
                    />
                </motion.g>
            </Vis>
            <Vis vis={beat >= 2}>
                <motion.g initial={false} animate={{ opacity: demp(2) }}>
                    <Etikett
                        x={470}
                        y={530}
                        tekst="Tror feilaktig: bra for meg"
                        str={34}
                        farge={ROD}
                    />
                    <Pil x1={860} x2={1040} y={530} farge={KRITT_ROD} />
                    <Etikett x={1190} y={530} tekst="Gjør ondt" farge={ROD} forsinkelse={0.9} />
                    {beat === 2 && (
                        <text
                            x={800}
                            y={620}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={800}
                            fill={KRITT}
                        >
                            Sokrates: ikke med vilje, men av uvitenhet
                        </text>
                    )}
                </motion.g>
            </Vis>
            <Vis vis={beat >= 3}>
                <Etikett
                    x={800}
                    y={680}
                    tekst="Sokrates: visdom er den viktigste dygden"
                    str={40}
                    farge={GULL}
                    fyll="#fffbeb"
                />
                <text
                    x={800}
                    y={756}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={800}
                    fill={KRITT}
                >
                    Synet kalles etisk intellektualisme: det gode kommer av å vite
                </text>
            </Vis>
        </g>
    );
}
