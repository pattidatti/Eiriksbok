import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate, Kort, Overskrift, Vis } from './felles';
import { FONT } from './stil';

/**
 * Nozicks slaveskala som søyler. Hver rad er arbeidstiden din: rødt er det mesteren tar,
 * grønt er ditt. Trinn 1: alt. Trinn 2: halvparten. Trinn 3: halvparten, men du stemmer.
 * Så spørsmålet, så en stat som tar 50 prosent skatt, og til slutt boka fra 1974.
 */

const X0 = 560;
const BREDDE = 940;
const HOYDE = 84;

function Rad({
    y,
    etikett,
    andel,
    tekstTatt,
    tekstDin,
    farge = '#b91c1c',
    stemme = false,
}: {
    y: number;
    etikett: string;
    andel: number;
    tekstTatt: string;
    tekstDin?: string;
    farge?: string;
    stemme?: boolean;
}) {
    const tatt = BREDDE * andel;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <text x={X0 - 30} y={y + HOYDE / 2 + 13} textAnchor="end" fontSize={38} fontWeight={800} fill="#0f172a" style={FONT}>
                {etikett}
            </text>
            <rect x={X0} y={y} width={BREDDE} height={HOYDE} rx={12} fill="#bbf7d0" />
            <motion.rect
                x={X0}
                y={y}
                height={HOYDE}
                rx={12}
                fill={farge}
                initial={{ width: 0 }}
                animate={{ width: tatt }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            />
            <text x={X0 + tatt / 2} y={y + HOYDE / 2 + 12} textAnchor="middle" fontSize={36} fontWeight={800} fill="#ffffff" style={FONT}>
                {tekstTatt}
            </text>
            {tekstDin && (
                <text
                    x={X0 + tatt + (BREDDE - tatt) / 2}
                    y={y + HOYDE / 2 + 12}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={800}
                    fill="#14532d"
                    style={FONT}
                >
                    {tekstDin}
                </text>
            )}
            {stemme && (
                <g>
                    <rect x={X0 + BREDDE + 20} y={y + 10} width={64} height={64} rx={8} fill="#1e3a8a" />
                    <rect x={X0 + BREDDE + 36} y={y + 4} width={32} height={22} fill="#ffffff" stroke="#1e3a8a" strokeWidth={3} />
                </g>
            )}
        </motion.g>
    );
}

export function NapSkala({ beat }: VisualProps) {
    const overskrift = [
        'Nozicks skala: trinn 1',
        'Trinn 2: mesteren er snillere',
        'Trinn 3: du får stemme',
        'Nozick: når sluttet du å være slave?',
        'Hva er forskjellen?',
        'Anarki, stat og utopi (1974)',
    ][Math.min(beat, 5)];
    if (beat >= 5) {
        return (
            <Flate bakgrunn="#f4efe6">
                <Overskrift tekst={overskrift} />
                <g>
                    <rect x={180} y={230} width={380} height={520} rx={14} fill="#1e3a8a" />
                    <rect x={198} y={240} width={350} height={500} rx={10} fill="#1d4ed8" stroke="#93c5fd" strokeWidth={3} />
                    <text x={373} y={420} textAnchor="middle" fontSize={50} fontWeight={800} fill="#ffffff" style={FONT}>
                        Anarki,
                    </text>
                    <text x={373} y={484} textAnchor="middle" fontSize={50} fontWeight={800} fill="#ffffff" style={FONT}>
                        stat og
                    </text>
                    <text x={373} y={548} textAnchor="middle" fontSize={50} fontWeight={800} fill="#ffffff" style={FONT}>
                        utopi
                    </text>
                    <text x={373} y={660} textAnchor="middle" fontSize={34} fontWeight={700} fill="#bfdbfe" style={FONT}>
                        Robert Nozick
                    </text>
                </g>
                <Kort x={1060} y={330} tekst="Nozick: staten kan bare begrense deg" str={38} />
                <Kort x={1060} y={430} tekst="hvis du krenker andres rettigheter" str={38} farge="#fef3c7" kant="#d97706" />
                <Kort x={1060} y={590} tekst="Ikke uten videre rett til skatt" str={38} farge="#fee2e2" kant="#dc2626" />
            </Flate>
        );
    }
    return (
        <Flate bakgrunn="#f4efe6">
            <Overskrift tekst={overskrift} />
            <text x={X0} y={200} fontSize={30} fontWeight={700} fill="#475569" style={FONT}>
                Arbeidstiden din
            </text>
            <g>
                <rect x={X0 + BREDDE - 360} y={176} width={30} height={30} rx={6} fill="#b91c1c" />
                <text x={X0 + BREDDE - 318} y={201} fontSize={28} fontWeight={700} fill="#475569" style={FONT}>
                    tatt
                </text>
                <rect x={X0 + BREDDE - 220} y={176} width={30} height={30} rx={6} fill="#bbf7d0" />
                <text x={X0 + BREDDE - 178} y={201} fontSize={28} fontWeight={700} fill="#475569" style={FONT}>
                    din egen
                </text>
            </g>
            <Rad y={240} etikett="Trinn 1" andel={1} tekstTatt="Mesteren tar alt" />
            <Vis vis={beat >= 1}>
                <Rad y={370} etikett="Trinn 2" andel={0.5} tekstTatt="Mesteren: halve tiden" tekstDin="Din egen tid" />
            </Vis>
            <Vis vis={beat >= 2}>
                <Rad
                    y={500}
                    etikett="Trinn 3"
                    andel={0.5}
                    tekstTatt="Du stemmer om dette"
                    tekstDin="Din egen tid"
                    stemme
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Kort x={1030} y={720} tekst="De fleste: fortsatt slave på trinn 2" str={44} farge="#fef3c7" kant="#d97706" />
            </Vis>
            <Vis vis={beat >= 4}>
                <Rad
                    y={630}
                    etikett="Stat, 50 % skatt"
                    andel={0.5}
                    tekstTatt="Skatt: 50 prosent"
                    tekstDin="Din egen lønn"
                    farge="#c2410c"
                />
                <Kort x={1030} y={800} tekst="Nozick: som om staten eide en del av arbeidet" str={32} />
            </Vis>
        </Flate>
    );
}
