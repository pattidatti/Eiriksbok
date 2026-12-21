import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, H, BLEKK, ROD, BLAA, GRONN, GULL } from './felles2d';
import { Etikett, Figur, Overskrift, Vis } from './SokratesDeler';

/**
 * Sofistene og Sokrates i en matrise med to akser: betaling (tar betalt / gratis) og målet
 * med undervisningen (overtale, sant eller ikke / at folk tenker selv). Sofistene kommer
 * reisende inn, finner plassen sin nede til venstre, og Sokrates havner oppe til høyre.
 */

const TITLER = [
    'Sofistene: omreisende lærere',
    'Sofistene: tok betalt for å lære å overtale',
    'Sokrates: gratis, og ingen ferdige svar',
    'Sokrates: målet er at folk tenker selv',
];

// Rutenettet: to kolonner og to rader.
const GX0 = 430;
const GX1 = 995;
const GX2 = 1560;
const GY0 = 240;
const GY1 = 535;
const GY2 = 830;
const SOFIST = '#8a5a2b';

/** Kort med to linjer tekst, midtstilt på (x, y). */
function ToLinjer({
    x,
    y,
    linjer,
    farge,
    bredde,
    str = 34,
}: {
    x: number;
    y: number;
    linjer: [string, string];
    farge: string;
    bredde: number;
    str?: number;
}) {
    const h = str * 2 * 1.3 + 30;
    return (
        <g>
            <rect
                x={x - bredde / 2}
                y={y - h / 2}
                width={bredde}
                height={h}
                rx={16}
                fill="#ffffff"
                stroke={farge}
                strokeWidth={5}
            />
            <text
                x={x}
                y={y - str * 0.3}
                textAnchor="middle"
                fontSize={str}
                fontWeight={800}
                fill={farge}
            >
                {linjer[0]}
            </text>
            <text
                x={x}
                y={y + str * 1.0}
                textAnchor="middle"
                fontSize={str}
                fontWeight={700}
                fill={BLEKK}
            >
                {linjer[1]}
            </text>
        </g>
    );
}

/** Radoverskrift til venstre for rutenettet: tre linjer tekst med en farget strek. */
function Rad({ y, farge, linjer }: { y: number; farge: string; linjer: string[] }) {
    return (
        <g>
            <rect x={40} y={y - 75} width={10} height={150} rx={5} fill={farge} />
            {linjer.map((l, i) => (
                <text
                    key={l}
                    x={70}
                    y={y - 32 + i * 46}
                    fontSize={i === 0 ? 34 : 38}
                    fontWeight={i === 0 ? 700 : 800}
                    fill={i === 0 ? farge : BLEKK}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

export function SokratesMatrise({ beat }: VisualProps) {
    const tittel = TITLER[Math.min(beat, 3)];
    // Sofistene står på reiseveien i beat 0, og nede til venstre fra beat 1.
    const sofister =
        beat === 0
            ? [
                  { x: 760, y: GY2 - 20 },
                  { x: 1080, y: GY2 - 20 },
              ]
            : [
                  { x: 600, y: GY2 - 20 },
                  { x: 820, y: GY2 - 20 },
              ];
    return (
        <div className="absolute inset-0" style={{ background: '#fdfdfb' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {/* Rutepapir: matrisen er et diagram, ikke en scene */}
                <defs>
                    <pattern
                        id="sokrates-ruter"
                        width={50}
                        height={50}
                        patternUnits="userSpaceOnUse"
                    >
                        <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#dbe4ee" strokeWidth={2} />
                    </pattern>
                </defs>
                <rect x={0} y={0} width={B} height={H} fill="url(#sokrates-ruter)" />
                {/* Ruter som tones når de får mening */}
                <motion.rect
                    x={GX0}
                    y={GY1}
                    width={GX1 - GX0}
                    height={GY2 - GY1}
                    fill="#f3d9b8"
                    initial={false}
                    animate={{ opacity: beat >= 1 ? 1 : 0 }}
                    transition={{ duration: 0.6 }}
                />
                <motion.rect
                    x={GX1}
                    y={GY0}
                    width={GX2 - GX1}
                    height={GY1 - GY0}
                    fill="#cfe9e4"
                    initial={false}
                    animate={{ opacity: beat >= 3 ? 1 : 0 }}
                    transition={{ duration: 0.6 }}
                />

                {/* Rutenettet, fra beat 1 */}
                <motion.g initial={false} animate={{ opacity: beat >= 1 ? 1 : 0 }}>
                    <rect
                        x={GX0}
                        y={GY0}
                        width={GX2 - GX0}
                        height={GY2 - GY0}
                        fill="none"
                        stroke="#a8a29e"
                        strokeWidth={4}
                    />
                    <line x1={GX1} y1={GY0} x2={GX1} y2={GY2} stroke="#a8a29e" strokeWidth={4} />
                    <line x1={GX0} y1={GY1} x2={GX2} y2={GY1} stroke="#a8a29e" strokeWidth={4} />
                </motion.g>

                {/* Beat 0: reiseveien mellom byene */}
                <Vis vis={beat === 0}>
                    <path
                        d={`M ${GX0 + 30} ${GY2 - 10} L ${GX2 - 30} ${GY2 - 10}`}
                        stroke={SOFIST}
                        strokeWidth={6}
                        strokeDasharray="18 16"
                        fill="none"
                    />
                    {[GX0 + 60, 920, GX2 - 60].map((x) => (
                        <circle key={x} cx={x} cy={GY2 - 10} r={14} fill={SOFIST} />
                    ))}
                    <Etikett x={920} y={560} tekst="Sofister: omreisende lærere" farge={GULL} />
                </Vis>

                {/* Kolonneoverskrifter */}
                <Vis vis={beat >= 1}>
                    <Etikett x={(GX0 + GX1) / 2} y={190} tekst="Tar betalt" farge={GULL} />
                </Vis>
                <Vis vis={beat >= 2}>
                    <Etikett x={(GX1 + GX2) / 2} y={190} tekst="Gratis" farge={BLAA} />
                </Vis>

                {/* Radoverskrifter */}
                <Vis vis={beat >= 1}>
                    <Rad
                        y={(GY1 + GY2) / 2}
                        farge={GULL}
                        linjer={['Målet:', 'overtale,', 'sant eller ikke']}
                    />
                </Vis>
                <Vis vis={beat >= 3}>
                    <Rad
                        y={(GY0 + GY1) / 2}
                        farge={GRONN}
                        linjer={['Målet:', 'at folk', 'tenker selv']}
                    />
                </Vis>

                {/* Sofistene */}
                {sofister.map((s, i) => (
                    <motion.g
                        key={i}
                        initial={false}
                        animate={{ x: s.x, y: s.y }}
                        transition={{ duration: 1.2, ease: 'easeInOut' }}
                    >
                        <Figur x={0} y={0} farge={SOFIST} skala={0.7} />
                    </motion.g>
                ))}
                <Vis vis={beat >= 1}>
                    <ToLinjer
                        x={(GX0 + GX1) / 2}
                        y={GY1 + 58}
                        linjer={['Sofistene', 'lærte bort å overtale']}
                        farge={GULL}
                        bredde={500}
                    />
                </Vis>

                {/* Sokrates */}
                <Vis vis={beat >= 2}>
                    <Figur x={1100} y={GY1 - 20} sokrates skala={0.7} />
                    <ToLinjer
                        x={1370}
                        y={GY0 + 120}
                        linjer={['Sokrates', 'stiller spørsmål']}
                        farge={BLAA}
                        bredde={360}
                        str={32}
                    />
                    <text
                        x={1370}
                        y={GY1 - 60}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={700}
                        fill={BLEKK}
                    >
                        ingen ferdige svar
                    </text>
                </Vis>

                {/* Beat 3: det Sokrates kjempet mot */}
                <Vis vis={beat >= 3}>
                    <g>
                        <rect
                            x={GX1 + 15}
                            y={GY1 + 40}
                            width={GX2 - GX1 - 30}
                            height={GY2 - GY1 - 80}
                            rx={18}
                            fill="#ffffff"
                            stroke={ROD}
                            strokeWidth={5}
                        />
                        <text
                            x={(GX1 + GX2) / 2}
                            y={GY1 + 105}
                            textAnchor="middle"
                            fontSize={30}
                            fontWeight={700}
                            fill={ROD}
                        >
                            Sokrates kjempet mot ideen:
                        </text>
                        <text
                            x={(GX1 + GX2) / 2}
                            y={GY1 + 160}
                            textAnchor="middle"
                            fontSize={38}
                            fontWeight={800}
                            fill={BLEKK}
                        >
                            sannheten er relativ
                        </text>
                        <text
                            x={(GX1 + GX2) / 2}
                            y={GY1 + 215}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={700}
                            fill={BLEKK}
                        >
                            ingenting er sant for alle
                        </text>
                    </g>
                </Vis>
            </svg>
            <Flate>
                <Overskrift tekst={tittel} />
            </Flate>
        </div>
    );
}
