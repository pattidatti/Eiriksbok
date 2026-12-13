import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Naturretten gjennom tidene, med Spooner i 1845. Aksen er lineær fra 1580 til 1990, så
 * avstandene mellom årstallene stemmer. Merkene står i to rader med strek ned til året.
 */

const X0 = 120;
const X1 = 1480;
const AAR0 = 1580;
const AAR1 = 1990;
const AKSE_Y = 470;
const x = (aar: number) => X0 + ((aar - AAR0) / (AAR1 - AAR0)) * (X1 - X0);

interface Hendelse {
    aar: number;
    tekst: string;
    kortX: number;
    over: boolean;
    fraBeat: number;
    farge: string;
}

const HENDELSER: Hendelse[] = [
    {
        aar: 1609,
        tekst: 'Grotius: havet er fritt',
        kortX: 260,
        over: true,
        fraBeat: 0,
        farge: '#ea580c',
    },
    {
        aar: 1625,
        tekst: 'Grotius: krigens regler',
        kortX: 330,
        over: false,
        fraBeat: 0,
        farge: '#ea580c',
    },
    { aar: 1776, tekst: 'USA: uavhengighet', kortX: 640, over: true, fraBeat: 0, farge: '#1d4ed8' },
    { aar: 1787, tekst: 'USA: grunnloven', kortX: 760, over: false, fraBeat: 0, farge: '#1d4ed8' },
    {
        aar: 1789,
        tekst: 'Frankrike: menneskerettigheter',
        kortX: 1080,
        over: true,
        fraBeat: 0,
        farge: '#be123c',
    },
    { aar: 1845, tekst: 'Spooner: boka', kortX: 1110, over: false, fraBeat: 1, farge: '#15803d' },
    { aar: 1963, tekst: 'King: brevet', kortX: 1380, over: false, fraBeat: 3, farge: '#7c3aed' },
];

function Merke({ h, aktiv }: { h: Hendelse; aktiv: boolean }) {
    const dx = x(h.aar);
    const ky = h.over ? 290 : 650;
    const b = Math.max(h.tekst.length * 28 * 0.6 + 50, 170);
    return (
        <g opacity={aktiv ? 1 : 0.75}>
            <line
                x1={dx}
                y1={AKSE_Y}
                x2={h.kortX}
                y2={h.over ? ky + 50 : ky - 50}
                stroke={h.farge}
                strokeWidth={4}
            />
            <circle
                cx={dx}
                cy={AKSE_Y}
                r={aktiv ? 18 : 12}
                fill={h.farge}
                stroke="#fff"
                strokeWidth={4}
            />
            <rect
                x={h.kortX - b / 2}
                y={ky - 50}
                width={b}
                height={100}
                rx={18}
                fill="#ffffff"
                stroke={h.farge}
                strokeWidth={aktiv ? 5 : 3}
            />
            <Tekst x={h.kortX} y={ky - 6} str={36} farge={h.farge}>
                {h.aar}
            </Tekst>
            <Tekst x={h.kortX} y={ky + 32} str={28} farge="#0f172a" vekt={700}>
                {h.tekst}
            </Tekst>
        </g>
    );
}

export function NaturrettTidslinje({ beat }: VisualProps) {
    const overskrift = [
        'Mange sa: slaveriet står i grunnloven',
        'Lysander Spooner, 1845',
        'Spooner: ingen ekte lov',
        'Spooner: makt gir ikke rett',
    ][Math.min(beat, 3)];
    const aktivt = (h: Hendelse) =>
        beat === 0 ? h.aar === 1787 : beat <= 2 ? h.aar === 1845 : h.aar === 1845 || h.aar === 1963;
    return (
        <Flate>
            <line x1={X0} y1={AKSE_Y} x2={X1} y2={AKSE_Y} stroke="#475569" strokeWidth={6} />
            {[1600, 1700, 1800, 1900].map((aar) => (
                <g key={aar}>
                    <line
                        x1={x(aar)}
                        y1={AKSE_Y - 14}
                        x2={x(aar)}
                        y2={AKSE_Y + 14}
                        stroke="#475569"
                        strokeWidth={4}
                    />
                    <Tekst x={x(aar)} y={AKSE_Y + 52} str={26} farge="#64748b" vekt={600}>
                        {aar}
                    </Tekst>
                </g>
            ))}
            {HENDELSER.filter((h) => beat >= h.fraBeat).map((h) => (
                <Merke key={h.aar} h={h} aktiv={aktivt(h)} />
            ))}

            <Vis vis={beat === 0}>
                <Kort
                    x={800}
                    y={810}
                    tekst="Slaveriet er lovlig?"
                    str={36}
                    farge="#fee2e2"
                    kant="#dc2626"
                    tekstFarge="#7f1d1d"
                />
            </Vis>
            <Vis vis={beat === 1}>
                <Kort
                    x={800}
                    y={810}
                    tekst="Spooner: slaveriet er mot grunnloven"
                    str={34}
                    farge="#dcfce7"
                    kant="#15803d"
                    tekstFarge="#14532d"
                />
            </Vis>
            <Vis vis={beat === 2}>
                <Kort
                    x={800}
                    y={790}
                    tekst="Spooner: mot naturlige rettigheter er ingen ekte lov"
                    str={30}
                    farge="#ffffff"
                    kant="#15803d"
                    tekstFarge="#14532d"
                />
                <Kort
                    x={800}
                    y={862}
                    tekst="Spooner: Kongressen må avskaffe slaveriet"
                    str={28}
                    farge="#15803d"
                    kant="#15803d"
                    tekstFarge="#ffffff"
                />
            </Vis>
            <Vis vis={beat >= 3}>
                {/* Sleggen mot «makt gir rett» */}
                <rect
                    x={560}
                    y={760}
                    width={420}
                    height={100}
                    rx={10}
                    fill="#e2e8f0"
                    stroke="#475569"
                    strokeWidth={5}
                />
                <Tekst x={760} y={826} str={40} farge="#334155">
                    Makt gir rett
                </Tekst>
                <path
                    d="M 980 770 L 955 800 L 975 825 L 950 850"
                    fill="none"
                    stroke="#7f1d1d"
                    strokeWidth={6}
                />
                <motion.g
                    initial={{ rotate: -40 }}
                    animate={{ rotate: 0 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: 'easeIn' }}
                    style={{ transformOrigin: '1180px 860px', transformBox: 'view-box' }}
                >
                    <line
                        x1={1180}
                        y1={860}
                        x2={1010}
                        y2={760}
                        stroke="#78350f"
                        strokeWidth={16}
                        strokeLinecap="round"
                    />
                    <rect
                        x={985}
                        y={720}
                        width={60}
                        height={110}
                        rx={8}
                        fill="#334155"
                        transform="rotate(-30 1015 775)"
                    />
                </motion.g>
            </Vis>
            <Overskrift tekst={overskrift} />
        </Flate>
    );
}
