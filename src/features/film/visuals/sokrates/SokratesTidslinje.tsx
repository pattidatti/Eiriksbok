import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Flate } from '../shared';
import { B, H, PAPIR, BLEKK, ROD, BLAA, GULL, GRA, GRONN } from './felles2d';
import { Etikett, Overskrift, Vis } from './SokratesDeler';

/**
 * Tidslinja over Sokrates' liv, i riktig målestokk mellom de to årstallene artikkelen gir
 * (ca. 470 og 399 f.Kr.). «anklage»: veien fram mot anklagen i 399. Nederlaget i krigen har
 * ikke eget årstall i artikkelen, så det står som et kort over slutten av linja, uten merke
 * på aksen. «platon»: Sokrates' linje stopper i 399, og Platons linje fører arbeidet videre
 * (uten årstall, de står ikke i artikkelen).
 */

type Modus = 'anklage' | 'platon';

const X0 = 200;
const X1 = 1060;
const Y = 560;

const TITLER: Record<Modus, string[]> = {
    anklage: [
        'Atens ledere: en farlig provokatør',
        'Han lærte de unge å spørre',
        'Aten tapte krigen',
        '399 før Kristus: anklaget',
    ],
    platon: [
        'Platon: rystet av dommen',
        'Platon fører arbeidet videre',
        'Platons store spørsmål',
        'Platon skrev det ned',
    ],
};

export function SokratesTidslinje({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'anklage';
    const tittel = TITLER[modus][Math.min(beat, 3)];
    return (
        <div className="absolute inset-0" style={{ background: PAPIR }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <Akse platon={modus === 'platon'} />
                {modus === 'anklage' ? <Anklage beat={beat} /> : <Platon beat={beat} />}
            </svg>
            <Flate>
                <Overskrift tekst={tittel} />
            </Flate>
        </div>
    );
}

function Akse({ platon }: { platon: boolean }) {
    return (
        <g>
            <line x1={120} y1={Y} x2={1500} y2={Y} stroke={GRA} strokeWidth={4} />
            <line x1={X0} y1={Y - 18} x2={X0} y2={Y + 18} stroke={BLEKK} strokeWidth={5} />
            <line x1={X1} y1={Y - 18} x2={X1} y2={Y + 18} stroke={BLEKK} strokeWidth={5} />
            <text x={X0} y={Y + 62} textAnchor="middle" fontSize={34} fontWeight={800} fill={BLEKK}>
                ca. 470 f.Kr.
            </text>
            <text x={X1} y={Y + 62} textAnchor="middle" fontSize={34} fontWeight={800} fill={ROD}>
                399 f.Kr.
            </text>
            <motion.rect
                x={X0}
                y={Y - 46}
                height={30}
                rx={10}
                fill={platon ? '#64748b' : BLAA}
                initial={{ width: platon ? X1 - X0 : 0 }}
                animate={{ width: X1 - X0 }}
                transition={{ duration: 1.4 }}
            />
            <text
                x={X0 + 12}
                y={Y - 64}
                fontSize={32}
                fontWeight={800}
                fill={platon ? '#475569' : BLAA}
            >
                Sokrates' liv
            </text>
        </g>
    );
}

function Ung({ x }: { x: number }) {
    return (
        <g transform={`translate(${x}, ${Y - 60})`}>
            <path d="M -22 0 L -14 -80 L 14 -80 L 22 0 Z" fill="#3f6f6a" />
            <circle cx={0} cy={-100} r={20} fill="#e0b48c" stroke="#7c2d12" strokeWidth={2} />
            <text x={0} y={-132} textAnchor="middle" fontSize={44} fontWeight={900} fill={BLAA}>
                ?
            </text>
        </g>
    );
}

function Anklage({ beat }: { beat: number }) {
    return (
        <g>
            <Vis vis={beat === 0}>
                <Etikett x={630} y={300} tekst="Atens ledere: Sokrates skaper uro" farge={ROD} />
            </Vis>
            <Vis vis={beat === 1}>
                {[520, 640, 760].map((x) => (
                    <Ung key={x} x={x} />
                ))}
                <Etikett
                    x={640}
                    y={230}
                    tekst="Lederne: truer ordenen i samfunnet"
                    str={30}
                    farge={ROD}
                    forsinkelse={0.8}
                />
            </Vis>
            <Vis vis={beat === 2}>
                <Etikett x={960} y={250} tekst="Nederlag i peloponneskrigen" farge={BLEKK} />
                <Etikett
                    x={960}
                    y={360}
                    tekst="Aten vil ha noen å skylde på"
                    str={30}
                    farge={ROD}
                    forsinkelse={0.7}
                />
                <line
                    x1={990}
                    y1={395}
                    x2={990}
                    y2={Y - 60}
                    stroke={BLEKK}
                    strokeWidth={4}
                    strokeDasharray="10 10"
                />
            </Vis>
            <Vis vis={beat >= 3}>
                <circle cx={X1} cy={Y - 31} r={30} fill={ROD}>
                    <animate
                        attributeName="r"
                        values="26;36;26"
                        dur="1.8s"
                        repeatCount="indefinite"
                    />
                </circle>
                <Etikett
                    x={560}
                    y={720}
                    tekst="Anklage: ført ungdommen på villspor"
                    str={30}
                    farge={ROD}
                />
                <Etikett
                    x={1130}
                    y={810}
                    tekst="Anklage: fornektet gudene"
                    str={30}
                    farge={ROD}
                    forsinkelse={0.6}
                />
            </Vis>
        </g>
    );
}

function Platon({ beat }: { beat: number }) {
    const PX0 = 760;
    return (
        <g>
            <defs>
                <linearGradient id="sokrates-platon" x1="0" x2="1">
                    <stop offset="0" stopColor={GULL} stopOpacity={0} />
                    <stop offset="0.25" stopColor={GULL} stopOpacity={1} />
                </linearGradient>
            </defs>
            <motion.rect
                x={PX0}
                y={Y + 90}
                height={30}
                rx={10}
                fill="url(#sokrates-platon)"
                initial={{ width: X1 - PX0 }}
                animate={{ width: beat >= 1 ? 1460 - PX0 : X1 - PX0 }}
                transition={{ duration: 1.6 }}
            />
            <polygon
                points={`${beat >= 1 ? 1460 : X1},${Y + 80} ${beat >= 1 ? 1500 : X1 + 40},${Y + 105} ${beat >= 1 ? 1460 : X1},${Y + 130}`}
                fill={GULL}
            />
            <text x={PX0 + 70} y={Y + 172} fontSize={32} fontWeight={800} fill={GULL}>
                Platon, eleven
            </text>

            <Vis vis={beat === 0}>
                <Etikett x={X1} y={330} tekst="Sokrates dømt til døden" farge={ROD} />
                <Etikett x={X1} y={430} tekst="Platon blir rystet" farge={GULL} forsinkelse={0.7} />
            </Vis>
            <Vis vis={beat === 1}>
                <Etikett
                    x={1180}
                    y={340}
                    tekst="Bruker resten av livet på"
                    str={30}
                    farge={GULL}
                    tekstFarge={BLEKK}
                />
                <Etikett
                    x={1180}
                    y={420}
                    tekst="å føre arbeidet videre"
                    farge={GULL}
                    forsinkelse={0.4}
                />
            </Vis>
            <Vis vis={beat === 2}>
                <rect
                    x={330}
                    y={220}
                    width={940}
                    height={210}
                    rx={28}
                    fill="#ffffff"
                    stroke={GULL}
                    strokeWidth={6}
                />
                <text
                    x={800}
                    y={305}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    Hvordan bør en stat styres,
                </text>
                <text
                    x={800}
                    y={375}
                    textAnchor="middle"
                    fontSize={44}
                    fontWeight={900}
                    fill={BLEKK}
                >
                    så den viseste ikke blir drept?
                </text>
            </Vis>
            <Vis vis={beat >= 3}>
                <Bok x={1250} y={330} />
                <Etikett
                    x={700}
                    y={330}
                    tekst="Platon skrev ned livet og døden"
                    str={32}
                    farge={GRONN}
                    tekstFarge={BLEKK}
                />
                <Etikett
                    x={700}
                    y={420}
                    tekst="til læreren sin"
                    str={32}
                    farge={GRONN}
                    tekstFarge={BLEKK}
                    forsinkelse={0.3}
                />
            </Vis>
        </g>
    );
}

/** En åpen bokrull. */
function Bok({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x}, ${y})`}>
            <rect
                x={-120}
                y={-70}
                width={240}
                height={140}
                fill="#fef3c7"
                stroke="#92400e"
                strokeWidth={5}
            />
            <rect
                x={-140}
                y={-80}
                width={28}
                height={160}
                rx={14}
                fill="#d6a76a"
                stroke="#92400e"
                strokeWidth={4}
            />
            <rect
                x={112}
                y={-80}
                width={28}
                height={160}
                rx={14}
                fill="#d6a76a"
                stroke="#92400e"
                strokeWidth={4}
            />
            {[-40, -10, 20, 50].map((ly) => (
                <line
                    key={ly}
                    x1={-90}
                    y1={ly}
                    x2={90}
                    y2={ly}
                    stroke="#a16207"
                    strokeWidth={5}
                    strokeLinecap="round"
                />
            ))}
        </g>
    );
}
