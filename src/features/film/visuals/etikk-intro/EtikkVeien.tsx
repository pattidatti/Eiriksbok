import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { FONT } from './felles';
import { Kort, Overskrift, Person, SvgFlate, Vis } from './Svg';

/**
 * Trafikken som bilde på moral og etikk. «regler»: bilen som følger skiltene (moral) og
 * bordet der noen spør hvorfor skiltene står der (etikk). «valg»: et veiskille med et nytt
 * etisk valg på hver beat, til slutt den selvkjørende bilen.
 */

type Modus = 'regler' | 'valg';

function Bil({ farge = '#dc2626' }: { farge?: string }) {
    return (
        <g>
            <rect x={-110} y={-70} width={220} height={60} rx={18} fill={farge} />
            <path d="M -60 -70 L -36 -118 L 44 -118 L 70 -70 Z" fill={farge} />
            <path d="M -46 -74 L -30 -108 L 0 -108 L 0 -74 Z" fill="#bae6fd" />
            <path d="M 8 -74 L 8 -108 L 38 -108 L 58 -74 Z" fill="#bae6fd" />
            <circle cx={-62} cy={-8} r={24} fill="#111827" />
            <circle cx={62} cy={-8} r={24} fill="#111827" />
        </g>
    );
}

function Fartsskilt({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 6} y={y} width={12} height={170} fill="#64748b" />
            <circle cx={x} cy={y} r={56} fill="#ffffff" stroke="#dc2626" strokeWidth={14} />
            <text
                x={x}
                y={y + 18}
                textAnchor="middle"
                fontSize={50}
                fontWeight={900}
                fill="#0f172a"
                style={FONT}
            >
                50
            </text>
        </g>
    );
}

function Stoppskilt({ x, y }: { x: number; y: number }) {
    const pkt = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        return `${x + Math.cos(a) * 66},${y + Math.sin(a) * 66}`;
    }).join(' ');
    return (
        <g>
            <rect x={x - 6} y={y} width={12} height={170} fill="#64748b" />
            <polygon points={pkt} fill="#dc2626" stroke="#ffffff" strokeWidth={5} />
            <text
                x={x}
                y={y + 9}
                textAnchor="middle"
                fontSize={25}
                fontWeight={900}
                fill="#ffffff"
                style={FONT}
            >
                STOPP
            </text>
        </g>
    );
}

function Regler({ beat }: { beat: number }) {
    const bilX = [180, 260, 620, 620, 620, 620][Math.min(beat, 5)];
    const overskrift = [
        'Moral og etikk',
        'Moral: reglene vi lever etter',
        'Moral: trafikkreglene du følger',
        'Etikk: læren om moral',
        'Etikk spør hvorfor',
        'Skillet er ikke helt fast',
    ][Math.min(beat, 5)];
    return (
        <SvgFlate bakgrunn="#e8f1e4">
            {/* Veien */}
            <rect x={0} y={640} width={1600} height={170} fill="#57534e" />
            {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x={i * 140 + 20} y={718} width={80} height={14} fill="#f8fafc" />
            ))}
            <Vis vis={beat >= 1}>
                <Fartsskilt x={1000} y={470} />
                <Stoppskilt x={1380} y={470} />
            </Vis>
            <motion.g
                initial={false}
                animate={{ x: bilX }}
                transition={{ duration: 2.2, ease: 'easeInOut' }}
            >
                <g transform="translate(0 790)">
                    <Bil />
                </g>
            </motion.g>
            <Vis vis={beat === 0}>
                <Kort
                    x={560}
                    y={360}
                    tekst="Moral"
                    str={60}
                    farge="#0f766e"
                    kant="#0f766e"
                    tekstFarge="#ffffff"
                />
                <Kort
                    x={1040}
                    y={360}
                    tekst="Etikk"
                    str={60}
                    farge="#1d4ed8"
                    kant="#1d4ed8"
                    tekstFarge="#ffffff"
                />
                <text
                    x={800}
                    y={382}
                    textAnchor="middle"
                    fontSize={64}
                    fontWeight={900}
                    fill="#475569"
                    style={FONT}
                >
                    ?
                </text>
            </Vis>
            <Vis vis={beat === 1 || beat === 2}>
                <Kort
                    x={1190}
                    y={360}
                    tekst="Det vi gjør i hverdagen"
                    str={40}
                    farge="#0f766e"
                    kant="#0f766e"
                    tekstFarge="#ffffff"
                />
            </Vis>
            {/* Bordet der noen spør hvorfor */}
            <Vis vis={beat >= 3 && beat <= 4}>
                <g>
                    <rect x={150} y={330} width={380} height={26} rx={10} fill="#92400e" />
                    <rect x={190} y={356} width={16} height={110} fill="#78350f" />
                    <rect x={474} y={356} width={16} height={110} fill="#78350f" />
                    <Person x={200} y={330} farge="#475569" skala={0.75} />
                    <Person x={340} y={330} farge="#1d4ed8" skala={0.75} />
                    <Person x={480} y={330} farge="#7c2d12" skala={0.75} />
                </g>
            </Vis>
            <Vis vis={beat === 3}>
                <text
                    x={640}
                    y={420}
                    textAnchor="middle"
                    fontSize={110}
                    fontWeight={900}
                    fill="#1d4ed8"
                    style={FONT}
                >
                    ?
                </text>
                <Kort
                    x={1060}
                    y={300}
                    tekst="Hvorfor akkurat disse reglene?"
                    str={34}
                    farge="#1d4ed8"
                    kant="#1d4ed8"
                    tekstFarge="#ffffff"
                />
            </Vis>
            <Vis vis={beat === 4}>
                <Kort x={1040} y={230} tekst="Hvorfor skal man ikke lyve?" str={32} />
                <Kort
                    x={1040}
                    y={340}
                    tekst="Alltid galt å stjele, selv om barna sulter?"
                    str={30}
                />
            </Vis>
            <Vis vis={beat >= 5}>
                <Kort
                    x={560}
                    y={220}
                    tekst="Moral"
                    str={56}
                    farge="#0f766e"
                    kant="#0f766e"
                    tekstFarge="#ffffff"
                />
                <Kort
                    x={1040}
                    y={220}
                    tekst="Etikk"
                    str={56}
                    farge="#1d4ed8"
                    kant="#1d4ed8"
                    tekstFarge="#ffffff"
                />
                <path
                    d="M 700 220 L 900 220"
                    stroke="#475569"
                    strokeWidth={8}
                    strokeDasharray="18 14"
                />
                <Kort x={800} y={335} tekst="Brukes ulikt, også av fagfolk" str={32} />
            </Vis>
            <Overskrift tekst={overskrift} />
        </SvgFlate>
    );
}

/** To skilt ved enden av hver gren. */
function Skilt({
    venstre,
    hoyre,
    farge = '#ffffff',
}: {
    venstre: string;
    hoyre: string;
    farge?: string;
}) {
    return (
        <g>
            <rect x={330} y={300} width={12} height={150} fill="#64748b" />
            <rect x={1258} y={300} width={12} height={150} fill="#64748b" />
            <Kort x={336} y={290} tekst={venstre} str={34} farge={farge} kant="#0f172a" />
            <Kort x={1264} y={290} tekst={hoyre} str={34} farge={farge} kant="#0f172a" />
        </g>
    );
}

function Valg({ beat }: { beat: number }) {
    const overskrift = [
        'Etiske valg hver dag',
        'Hva kjøper du?',
        'Hva gjør du?',
        'Framtiden: den selvkjørende bilen',
        'Framtiden: flere store valg',
    ][Math.min(beat, 4)];
    return (
        <SvgFlate bakgrunn="#e8f1e4">
            {/* Veiskillet */}
            <path
                d="M 800 900 L 800 640 Q 800 560 620 520 L 200 440"
                fill="none"
                stroke="#57534e"
                strokeWidth={150}
                strokeLinejoin="round"
            />
            <path
                d="M 800 900 L 800 640 Q 800 560 980 520 L 1400 440"
                fill="none"
                stroke="#57534e"
                strokeWidth={150}
                strokeLinejoin="round"
            />
            <path
                d="M 800 900 L 800 650"
                stroke="#f8fafc"
                strokeWidth={10}
                strokeDasharray="40 30"
            />
            {beat <= 2 && <Person x={800} y={820} farge="#2563eb" skala={0.9} />}
            {beat >= 3 && (
                <g transform="translate(800 860) scale(0.9)">
                    <Bil farge="#475569" />
                </g>
            )}
            <Vis vis={beat === 1}>
                <Skilt venstre="Det billige" hoyre="Rettferdig laget" />
            </Vis>
            <Vis vis={beat === 2}>
                <Kort x={800} y={250} tekst="Si sannheten, selv om det sårer en venn?" str={34} />
                <Kort x={800} y={360} tekst="Gripe inn når noen blir mobbet?" str={34} />
            </Vis>
            <Vis vis={beat === 3}>
                <Skilt venstre="Passasjeren?" hoyre="Fotgjengeren?" farge="#fee2e2" />
            </Vis>
            <Vis vis={beat >= 4}>
                <Kort
                    x={800}
                    y={250}
                    tekst="Genredigering"
                    str={36}
                    farge="#ede9fe"
                    kant="#7c3aed"
                />
                <Kort
                    x={800}
                    y={360}
                    tekst="Hvordan dele jordas begrensede ressurser?"
                    str={34}
                    farge="#dcfce7"
                    kant="#15803d"
                />
            </Vis>
            <Overskrift tekst={overskrift} />
        </SvgFlate>
    );
}

export function EtikkVeien({ beat, props }: VisualProps<{ modus?: Modus }>) {
    return (props.modus ?? 'regler') === 'regler' ? <Regler beat={beat} /> : <Valg beat={beat} />;
}
