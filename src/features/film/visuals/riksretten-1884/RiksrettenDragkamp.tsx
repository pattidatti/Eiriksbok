import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Overskrift, Vis } from './felles';
import { FONT, JA, KONGE, KONGE_LYS, NEI, STORTING, STORTING_MORK } from './maal';

/**
 * Dragkampen mellom Stortinget (til venstre) og kongen med regjeringen (til høyre). Tauet
 * flytter seg mot den som har overtaket. Tre moduser:
 * - veto: fire vedtak, fire nei (1872, 1874, 1877, 1880).
 * - strid: absolutt mot utsettende veto, 9. juni 1880, Selmer tar over, juristene i 1881.
 * - april: Aprilministeriet, og Sverdrup som vinner til slutt.
 */

type Modus = 'veto' | 'strid' | 'april';

const BAKKE = 720;
const TAU = 570;

/** Hvor langt tauet er dratt (positivt = mot kongen). */
const DRAG: Record<Modus, number[]> = {
    veto: [0, 35, 70, 100, 100],
    strid: [100, 100, 50, 30, 30, 80],
    april: [60, 60, 20, 0, -80, -120],
};

const OVERSKRIFT: Record<Modus, string[]> = {
    veto: [
        'Slik endres Grunnloven',
        '1872: kongen sier nei',
        '1874: nei igjen',
        'Fire vedtak, fire nei',
        'Veto: jeg forbyr',
    ],
    strid: [
        'Hvor sterkt er vetoet?',
        'Kongen og regjeringen mener',
        'Flertallet på Stortinget mener',
        '9. juni 1880',
        'Høsten 1880: helt fast',
        '1881: juristene',
    ],
    april: [
        'Kongens siste forsøk',
        'Aprilministeriet',
        '31. mai: vil gå av',
        'Ingen klarer det',
        'Kongen må gå til Sverdrup',
        'Stortinget vant dragkampen',
    ],
};

function Lag({ beat, modus }: { beat: number; modus: Modus }) {
    const aprilBorte = modus === 'april' && beat >= 2;
    return (
        <g>
            {/* Tauet */}
            <line
                x1={130}
                y1={TAU}
                x2={1470}
                y2={TAU}
                stroke="#a16207"
                strokeWidth={14}
                strokeLinecap="round"
            />
            <line
                x1={130}
                y1={TAU}
                x2={1470}
                y2={TAU}
                stroke="#ca8a04"
                strokeWidth={6}
                strokeDasharray="18 12"
            />
            {/* Merket midt på tauet */}
            <path d={`M 800 ${TAU} L 790 ${TAU + 90} L 810 ${TAU + 90} Z`} fill={NEI} />
            <rect x={770} y={TAU + 80} width={60} height={34} rx={6} fill={NEI} />

            {/* Stortinget */}
            {[180, 280, 380].map((x, i) => (
                <Figur key={i} x={x} y={BAKKE} farge={STORTING} skala={1.1} />
            ))}
            {/* Kongen og regjeringen */}
            {[1220, 1320].map((x, i) => (
                <g key={i} opacity={aprilBorte ? 0.22 : 1}>
                    <Figur
                        x={x}
                        y={BAKKE}
                        farge={modus === 'april' ? '#be185d' : KONGE}
                        skala={1.1}
                    />
                </g>
            ))}
            <Figur x={1420} y={BAKKE} farge={KONGE} skala={1.1} krone />
        </g>
    );
}

function Aarstall({ x, aar, synlig }: { x: number; aar: string; synlig: boolean }) {
    return (
        <Vis vis={synlig}>
            <rect
                x={x - 110}
                y={170}
                width={220}
                height={150}
                rx={18}
                fill="#ffffff"
                stroke={STORTING}
                strokeWidth={5}
            />
            <text
                x={x}
                y={224}
                textAnchor="middle"
                fontSize={44}
                fontWeight={900}
                fill={STORTING_MORK}
                style={FONT}
            >
                {aar}
            </text>
            <text
                x={x}
                y={262}
                textAnchor="middle"
                fontSize={32}
                fontWeight={700}
                fill="#334155"
                style={FONT}
            >
                Stortinget: ja
            </text>
            <text
                x={x}
                y={302}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill={NEI}
                style={FONT}
            >
                Kongen: NEI
            </text>
        </Vis>
    );
}

function Veto({ beat }: { beat: number }) {
    return (
        <>
            <Vis vis={beat === 0}>
                <Kort
                    x={330}
                    y={330}
                    linjer={['1. Stortinget', 'gjør et vedtak']}
                    str={38}
                    kant={STORTING}
                />
                <Kort
                    x={1270}
                    y={330}
                    linjer={['2. Kongen', 'må godta det']}
                    str={38}
                    kant={KONGE}
                />
            </Vis>
            <Aarstall x={350} aar="1872" synlig={beat >= 1} />
            <Aarstall x={650} aar="1874" synlig={beat >= 2} />
            <Aarstall x={950} aar="1877" synlig={beat >= 3} />
            <Aarstall x={1250} aar="1880" synlig={beat >= 3} />
            <Vis vis={beat >= 4}>
                <g transform="rotate(-6 800 420)">
                    <rect
                        x={560}
                        y={360}
                        width={480}
                        height={120}
                        rx={16}
                        fill="#ffffff"
                        stroke={NEI}
                        strokeWidth={10}
                    />
                    <text
                        x={800}
                        y={418}
                        textAnchor="middle"
                        fontSize={56}
                        fontWeight={900}
                        fill={NEI}
                        style={FONT}
                    >
                        VETO
                    </text>
                    <text
                        x={800}
                        y={460}
                        textAnchor="middle"
                        fontSize={30}
                        fontWeight={700}
                        fill={NEI}
                        style={FONT}
                    >
                        latin: jeg forbyr
                    </text>
                </g>
            </Vis>
        </>
    );
}

function Rute({ x, y, ok }: { x: number; y: number; ok: boolean }) {
    return (
        <g>
            <rect x={x - 34} y={y - 34} width={68} height={68} rx={12} fill={ok ? JA : NEI} />
            {ok ? (
                <path
                    d={`M ${x - 16} ${y} L ${x - 4} ${y + 14} L ${x + 18} ${y - 14}`}
                    stroke="#ffffff"
                    strokeWidth={8}
                    fill="none"
                    strokeLinecap="round"
                />
            ) : (
                <path
                    d={`M ${x - 14} ${y - 14} L ${x + 14} ${y + 14} M ${x + 14} ${y - 14} L ${x - 14} ${y + 14}`}
                    stroke="#ffffff"
                    strokeWidth={8}
                    strokeLinecap="round"
                />
            )}
        </g>
    );
}

function Strid({ beat }: { beat: number }) {
    return (
        <>
            <Vis vis={beat === 0}>
                <Kort
                    x={800}
                    y={330}
                    linjer={['Kan kongen si nei for alltid?']}
                    str={42}
                    kant="#475569"
                />
            </Vis>
            <Vis vis={beat === 1 || beat === 2}>
                <Kort
                    x={1230}
                    y={260}
                    linjer={[
                        'Kongen og regjeringen:',
                        'absolutt veto i',
                        'grunnlovssaker,',
                        'nei for alltid',
                    ]}
                    str={36}
                    farge={KONGE_LYS}
                    kant={KONGE}
                />
            </Vis>
            <Vis vis={beat === 2}>
                <Kort
                    x={400}
                    y={250}
                    linjer={[
                        'Flertallet på Stortinget:',
                        'nei tre ganger,',
                        'fjerde gang gjelder det',
                    ]}
                    str={34}
                    kant={STORTING}
                />
                <Rute x={270} y={420} ok={false} />
                <Rute x={355} y={420} ok={false} />
                <Rute x={440} y={420} ok={false} />
                <Rute x={525} y={420} ok />
            </Vis>
            <Vis vis={beat === 3}>
                <Kort
                    x={400}
                    y={280}
                    linjer={['Stortinget:', 'vedtaket er nå', 'gyldig grunnlov']}
                    str={38}
                    kant={STORTING}
                />
                <Kort
                    x={1230}
                    y={280}
                    linjer={['Regjeringen:', 'nekter å gjøre', 'det kjent']}
                    str={38}
                    farge={KONGE_LYS}
                    kant={KONGE}
                />
            </Vis>
            <Vis vis={beat >= 4}>
                <g>
                    <rect x={740} y={380} width={120} height={96} rx={14} fill="#475569" />
                    <path
                        d="M 760 380 L 760 340 Q 800 290 840 340 L 840 380"
                        fill="none"
                        stroke="#475569"
                        strokeWidth={14}
                    />
                    <circle cx={800} cy={425} r={12} fill="#ffffff" />
                    <text
                        x={800}
                        y={530}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={800}
                        fill="#334155"
                        style={FONT}
                    >
                        helt fast
                    </text>
                </g>
            </Vis>
            <Vis vis={beat === 4}>
                <Kort
                    x={1260}
                    y={260}
                    linjer={['Statsminister Stang går av,', 'Selmer lager ny regjering']}
                    str={34}
                    farge={KONGE_LYS}
                    kant={KONGE}
                />
            </Vis>
            <Vis vis={beat >= 5}>
                <Kort
                    x={1230}
                    y={250}
                    linjer={[
                        '1881: juristene ved',
                        'universitetet i Christiania',
                        'støtter kongen',
                    ]}
                    str={34}
                    farge={KONGE_LYS}
                    kant={KONGE}
                />
            </Vis>
        </>
    );
}

const DATOER = [
    { tekst: '3. april', beat: 0 },
    { tekst: '31. mai', beat: 2 },
    { tekst: '23. juni', beat: 4 },
    { tekst: '26. juni', beat: 4 },
    { tekst: '1. juli', beat: 5 },
];

function April({ beat }: { beat: number }) {
    return (
        <>
            {/* Datoene i 1884 */}
            <line x1={200} y1={175} x2={1400} y2={175} stroke="#94a3b8" strokeWidth={5} />
            <text
                x={140}
                y={187}
                textAnchor="middle"
                fontSize={32}
                fontWeight={800}
                fill="#475569"
                style={FONT}
            >
                1884
            </text>
            {DATOER.map((d, i) => (
                <Vis key={d.tekst} vis={beat >= d.beat}>
                    <rect
                        x={300 + i * 250 - 95}
                        y={145}
                        width={190}
                        height={60}
                        rx={14}
                        fill={i >= 2 ? STORTING : KONGE}
                    />
                    <text
                        x={300 + i * 250}
                        y={187}
                        textAnchor="middle"
                        fontSize={32}
                        fontWeight={800}
                        fill="#ffffff"
                        style={FONT}
                    >
                        {d.tekst}
                    </text>
                </Vis>
            ))}

            <Vis vis={beat <= 1}>
                <Kort
                    x={1230}
                    y={340}
                    linjer={
                        beat === 0
                            ? ['Ny regjering:', 'Schweigaard']
                            : ['Aprilministeriet:', 'uten flertallet', 'på Stortinget']
                    }
                    str={38}
                    farge={KONGE_LYS}
                    kant={KONGE}
                />
            </Vis>
            <Vis vis={beat === 2}>
                <Kort
                    x={1230}
                    y={340}
                    linjer={['Schweigaard:', 'vil gå av']}
                    str={40}
                    farge={KONGE_LYS}
                    kant={KONGE}
                />
            </Vis>
            <Vis vis={beat === 3}>
                <Kort
                    x={1150}
                    y={340}
                    linjer={['To andre prøver', 'å lage regjering.', 'Ingen klarer det']}
                    str={38}
                    farge={KONGE_LYS}
                    kant={KONGE}
                />
            </Vis>
            <Vis vis={beat >= 4}>
                <Kort
                    x={420}
                    y={340}
                    linjer={
                        beat === 4
                            ? ['Johan Sverdrup,', 'lederen for flertallet']
                            : ['Sverdrups regjering:', 'har flertallet med seg']
                    }
                    str={38}
                    kant={STORTING}
                />
            </Vis>
            <Vis vis={beat >= 5}>
                <Kort
                    x={1150}
                    y={360}
                    linjer={['1. juli: kongen skriver under.', 'Statsrådene skal møte i salen']}
                    str={34}
                    farge="#ecfdf5"
                    kant={JA}
                />
            </Vis>
        </>
    );
}

export function RiksrettenDragkamp({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'veto';
    const drag = DRAG[modus][Math.min(beat, DRAG[modus].length - 1)];
    const overskrift = OVERSKRIFT[modus][Math.min(beat, OVERSKRIFT[modus].length - 1)];
    return (
        <Flate bakgrunn="#f1ead9">
            {/* Bakken og midtstreken */}
            <rect x={0} y={BAKKE} width={1600} height={180} fill="#cbb994" />
            <line
                x1={800}
                y1={TAU - 40}
                x2={800}
                y2={BAKKE + 150}
                stroke="#64748b"
                strokeWidth={5}
                strokeDasharray="14 12"
            />

            <motion.g
                initial={false}
                animate={{ x: drag }}
                transition={{ type: 'spring', stiffness: 60, damping: 14 }}
            >
                <Lag beat={beat} modus={modus} />
            </motion.g>

            {/* Lagnavn står fast under bakkekanten */}
            <text
                x={280}
                y={BAKKE + 90}
                textAnchor="middle"
                fontSize={44}
                fontWeight={900}
                fill={STORTING_MORK}
                style={FONT}
            >
                Stortinget
            </text>
            <text
                x={1320}
                y={BAKKE + 90}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill={KONGE}
                style={FONT}
            >
                Kongen og regjeringen
            </text>

            {modus === 'veto' && <Veto beat={beat} />}
            {modus === 'strid' && <Strid beat={beat} />}
            {modus === 'april' && <April beat={beat} />}
            <Overskrift tekst={overskrift} />
        </Flate>
    );
}
