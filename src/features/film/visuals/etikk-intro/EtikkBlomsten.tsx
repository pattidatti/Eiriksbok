import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Kort, Overskrift, Person, SvgFlate, Vis } from './Svg';

/**
 * Det gode liv. Eudaimonia som en blomst som springer ut (menneskelig blomstring), kniven som
 * gjør det den er laget for, mennesket som bruker fornuften sammen med andre, og til slutt
 * blomsten med det Aristoteles mente også trengs: dygd, helse, venner og litt velstand.
 */

function Blomst({
    x,
    y,
    apen,
    skala = 1,
}: {
    x: number;
    y: number;
    apen: boolean;
    skala?: number;
}) {
    const s = apen ? 1 : 0.25;
    return (
        <g transform={`translate(${x} ${y}) scale(${skala})`}>
            <path d="M -70 0 L 70 0 L 52 110 L -52 110 Z" fill="#b45309" />
            <motion.path
                d="M 0 0 L 0 -260"
                stroke="#15803d"
                strokeWidth={14}
                initial={false}
                animate={{ pathLength: apen ? 1 : 0.35 }}
                transition={{ duration: 1.2 }}
            />
            <g transform={`translate(0 -260) scale(${s}) translate(0 260)`}>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                    const a = (i / 6) * Math.PI * 2;
                    return (
                        <ellipse
                            key={i}
                            cx={Math.cos(a) * 56}
                            cy={-260 + Math.sin(a) * 56}
                            rx={46}
                            ry={30}
                            transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 56} ${-260 + Math.sin(a) * 56})`}
                            fill="#f472b6"
                        />
                    );
                })}
                <circle cx={0} cy={-260} r={36} fill="#facc15" />
            </g>
        </g>
    );
}

function Kniv({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y}) rotate(-20)`}>
            <rect x={-200} y={-22} width={150} height={44} rx={14} fill="#78350f" />
            <path
                d="M -50 -26 L 200 -26 Q 230 -26 210 8 L -50 26 Z"
                fill="#cbd5e1"
                stroke="#64748b"
                strokeWidth={4}
            />
            <path d="M -50 20 L 205 4" stroke="#f8fafc" strokeWidth={4} />
        </g>
    );
}

function Lampe({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={34} fill="#fde68a" stroke="#f59e0b" strokeWidth={5} />
            <rect x={x - 14} y={y + 30} width={28} height={22} rx={4} fill="#64748b" />
            {[0, 1, 2, 3, 4].map((i) => {
                const a = -Math.PI / 2 + (i - 2) * 0.55;
                return (
                    <line
                        key={i}
                        x1={x + Math.cos(a) * 46}
                        y1={y + Math.sin(a) * 46}
                        x2={x + Math.cos(a) * 66}
                        y2={y + Math.sin(a) * 66}
                        stroke="#f59e0b"
                        strokeWidth={6}
                        strokeLinecap="round"
                    />
                );
            })}
        </g>
    );
}

export function EtikkBlomsten({ beat }: VisualProps) {
    const overskrift = [
        'Mer enn å unngå onde ting',
        'Eudaimonia: å leve godt',
        'En god kniv skjærer godt',
        'Et godt menneske?',
        'Dygd alene er ikke nok for å leve godt',
    ][Math.min(beat, 4)];
    const slutt = beat >= 4;
    return (
        <SvgFlate bakgrunn="#f3f0e6">
            <rect x={0} y={760} width={1600} height={140} fill="#e4dcc4" />
            {!slutt && (
                <>
                    <Blomst x={330} y={650} apen={beat >= 1} />
                    <Vis vis={beat === 0}>
                        <Kort x={850} y={420} tekst="Ikke bare: la være å gjøre galt" str={40} />
                    </Vis>
                    <Vis vis={beat >= 1}>
                        <Kort
                            x={300}
                            y={820}
                            tekst="Menneskelig blomstring"
                            str={34}
                            farge="#fce7f3"
                            kant="#db2777"
                        />
                    </Vis>
                    <Vis vis={beat >= 2}>
                        <Kniv x={800} y={480} />
                        <Kort x={800} y={640} tekst="Gjør det den er laget for" str={34} />
                    </Vis>
                    <Vis vis={beat >= 3}>
                        <Person x={1270} y={700} farge="#1d4ed8" skala={1.1} />
                        <Person x={1120} y={700} farge="#64748b" skala={0.85} />
                        <Person x={1420} y={700} farge="#64748b" skala={0.85} />
                        <Lampe x={1270} y={300} />
                        <Kort
                            x={1290}
                            y={820}
                            tekst="Fornuften, sammen med andre"
                            str={32}
                            farge="#dbeafe"
                            kant="#1d4ed8"
                        />
                    </Vis>
                </>
            )}
            {slutt && (
                <>
                    <Blomst x={800} y={640} apen skala={1.05} />
                    <Kort x={480} y={360} tekst="Dygd" str={40} farge="#fce7f3" kant="#db2777" />
                    <Kort x={1120} y={360} tekst="Helse" str={40} farge="#dcfce7" kant="#15803d" />
                    <Kort x={480} y={560} tekst="Venner" str={40} farge="#dbeafe" kant="#1d4ed8" />
                    <Kort
                        x={1120}
                        y={560}
                        tekst="Litt velstand"
                        str={40}
                        farge="#fef3c7"
                        kant="#b45309"
                    />
                </>
            )}
            <Overskrift tekst={overskrift} />
        </SvgFlate>
    );
}
