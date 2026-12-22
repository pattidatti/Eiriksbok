import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Loven og virkeligheten som to spor langs en tidsakse. Tre moduser:
 * - frist: vedtaket i 1792 med ti års frist, og tiåret fram til 1803 mot tiåret før
 * - handel: Danmark-Norge forbyr handelen i 1803, men eierskapet varer til 1848
 * - britisk: Storbritannia 1807 og 1833, og overgangstiden etter loven
 * Mørk blå bakgrunn, gull for loven og grått for virkeligheten.
 */

type Modus = 'frist' | 'handel' | 'britisk';

const B = 1600;
const H = 900;
const BAKGRUNN = '#0f1e36';
const LOV = '#facc15';
const VIRK = '#94a3b8';
const TEKST = '#f8fafc';
const ROD = '#f87171';

const LOV_Y = 330;
const VIRK_Y = 600;

function Inn({ children, forsinkelse = 0 }: { children: ReactNode; forsinkelse?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: forsinkelse }}
        >
            {children}
        </motion.g>
    );
}

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <motion.text
            key={tekst}
            x={B / 2}
            y={100}
            textAnchor="middle"
            fontSize={56}
            fontWeight={900}
            fill={TEKST}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {tekst}
        </motion.text>
    );
}

function Kort({
    x,
    y,
    linjer,
    kant = TEKST,
    fs = 36,
}: {
    x: number;
    y: number;
    linjer: string[];
    kant?: string;
    fs?: number;
}) {
    const lengst = Math.max(...linjer.map((l) => l.length));
    const b = lengst * fs * 0.6 + 56;
    const lh = fs * 1.25;
    const h = linjer.length * lh + 34;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={18}
                fill="#ffffff"
                stroke={kant}
                strokeWidth={5}
            />
            {linjer.map((l, i) => (
                <text
                    key={i}
                    x={x}
                    y={y - h / 2 + 17 + lh * (i + 0.78)}
                    textAnchor="middle"
                    fontSize={fs}
                    fontWeight={i === 0 ? 800 : 600}
                    fill={i === 0 ? '#0f172a' : '#334155'}
                >
                    {l}
                </text>
            ))}
        </g>
    );
}

export function AvskaffelseSpor({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props?.modus ?? 'handel';
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: BAKGRUNN }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'frist' && <Frist beat={beat} />}
                {modus === 'handel' && <Handel beat={beat} />}
                {modus === 'britisk' && <Britisk beat={beat} />}
            </svg>
        </div>
    );
}

/** Akse med årstall nederst. */
function Akse({
    fra,
    til,
    merker,
    x,
}: {
    fra: number;
    til: number;
    merker: number[];
    x: (ar: number) => number;
}) {
    return (
        <g>
            <line x1={x(fra)} y1={780} x2={x(til)} y2={780} stroke="#475569" strokeWidth={4} />
            {merker.map((m) => (
                <g key={m}>
                    <line x1={x(m)} y1={770} x2={x(m)} y2={790} stroke="#64748b" strokeWidth={4} />
                    <text
                        x={x(m)}
                        y={835}
                        textAnchor="middle"
                        fontSize={34}
                        fontWeight={700}
                        fill="#cbd5e1"
                    >
                        {m}
                    </text>
                </g>
            ))}
        </g>
    );
}

function SporNavn() {
    return (
        <g>
            <text x={90} y={LOV_Y - 70} fontSize={40} fontWeight={900} fill={LOV}>
                Loven
            </text>
            <text x={90} y={VIRK_Y - 70} fontSize={40} fontWeight={900} fill={VIRK}>
                Virkeligheten
            </text>
        </g>
    );
}

/** Et steg i lovsporet: en gul markør med årstall og tekst over. */
function LovSteg({
    x,
    ar,
    tekst,
    forsinkelse = 0,
}: {
    x: number;
    ar: string;
    tekst: string;
    forsinkelse?: number;
}) {
    return (
        <Inn forsinkelse={forsinkelse}>
            <rect x={x - 14} y={LOV_Y - 40} width={28} height={80} rx={6} fill={LOV} />
            <text
                x={x}
                y={LOV_Y + 90}
                textAnchor="middle"
                fontSize={40}
                fontWeight={900}
                fill={LOV}
            >
                {ar}
            </text>
            <text
                x={x}
                y={LOV_Y - 60}
                textAnchor="middle"
                fontSize={34}
                fontWeight={700}
                fill={TEKST}
            >
                {tekst}
            </text>
        </Inn>
    );
}

/** Et bånd i virkelighetssporet som vokser fram fra venstre. */
function Band({
    x1,
    x2,
    farge,
    tekst,
    stripet = false,
}: {
    x1: number;
    x2: number;
    farge: string;
    tekst: string;
    stripet?: boolean;
}) {
    return (
        <g>
            <motion.rect
                x={x1}
                y={VIRK_Y - 36}
                height={72}
                rx={10}
                fill={stripet ? 'url(#avsk-striper)' : farge}
                initial={{ width: 0 }}
                animate={{ width: x2 - x1 }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
            />
            <Inn forsinkelse={0.8}>
                <text
                    x={(x1 + x2) / 2}
                    y={VIRK_Y + 13}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    {tekst}
                </text>
            </Inn>
        </g>
    );
}

function Striper() {
    return (
        <defs>
            <pattern
                id="avsk-striper"
                width={28}
                height={28}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
            >
                <rect width={28} height={28} fill="#cbd5e1" />
                <rect width={12} height={28} fill="#94a3b8" />
            </pattern>
            <linearGradient id="avsk-fade" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#cbd5e1" stopOpacity={1} />
                <stop offset="0.6" stopColor="#cbd5e1" stopOpacity={1} />
                <stop offset="1" stopColor="#cbd5e1" stopOpacity={0} />
            </linearGradient>
        </defs>
    );
}

function Frist({ beat }: { beat: number }) {
    const x = (ar: number) => 200 + ((ar - 1790) / (1804 - 1790)) * 1200;
    if (beat === 3) {
        // To stolper: tiåret fram til 1803 er dobbelt så høyt som tiåret før.
        const bunn = 720;
        const h = 230;
        return (
            <>
                <Overskrift tekst="Tiåret fram til 1803: dobbelt så mange" />
                <line x1={300} y1={bunn} x2={1300} y2={bunn} stroke="#475569" strokeWidth={4} />
                <motion.rect
                    x={420}
                    width={260}
                    fill={VIRK}
                    initial={{ y: bunn, height: 0 }}
                    animate={{ y: bunn - h, height: h }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                />
                <motion.rect
                    x={920}
                    width={260}
                    fill={ROD}
                    initial={{ y: bunn, height: 0 }}
                    animate={{ y: bunn - 2 * h, height: 2 * h }}
                    transition={{ duration: 1.6, delay: 0.5, ease: 'easeOut' }}
                />
                <text
                    x={550}
                    y={bunn + 56}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={800}
                    fill={TEKST}
                >
                    Tiåret før
                </text>
                <text
                    x={1050}
                    y={bunn + 56}
                    textAnchor="middle"
                    fontSize={38}
                    fontWeight={800}
                    fill={TEKST}
                >
                    Tiåret fram til 1803
                </text>
                <Inn forsinkelse={1.8}>
                    <text
                        x={1050}
                        y={bunn - 2 * h - 24}
                        textAnchor="middle"
                        fontSize={44}
                        fontWeight={900}
                        fill={ROD}
                    >
                        over 30 000
                    </text>
                </Inn>
                <text
                    x={800}
                    y={880}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={700}
                    fill="#e2e8f0"
                >
                    Stolpene viser bare forholdet: dobbelt så mange
                </text>
            </>
        );
    }
    return (
        <>
            <Overskrift
                tekst={
                    beat === 0
                        ? 'København, 1792: ti års frist'
                        : beat === 1
                          ? 'Tanken bak fristen'
                          : 'Det som skjedde'
                }
            />
            <Akse fra={1790} til={1804} merker={[1792, 1803]} x={x} />
            <LovSteg x={x(1792)} ar="1792" tekst="Vedtaket" />
            <LovSteg x={x(1803)} ar="1803" tekst="Forbudet gjelder" forsinkelse={0.4} />
            {/* Klammen over fristen */}
            <Inn forsinkelse={0.8}>
                <path
                    d={`M ${x(1792)} 470 L ${x(1792)} 500 L ${x(1803)} 500 L ${x(1803)} 470`}
                    fill="none"
                    stroke={LOV}
                    strokeWidth={5}
                />
                <text
                    x={(x(1792) + x(1803)) / 2}
                    y={555}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={800}
                    fill={LOV}
                >
                    ti års frist
                </text>
            </Inn>
            {beat === 1 && (
                <Inn>
                    <Kort
                        x={800}
                        y={670}
                        linjer={['Tanken: plantasjene skulle', 'få tid til å stille om']}
                        kant={LOV}
                    />
                </Inn>
            )}
            {beat === 2 && (
                <>
                    <Inn>
                        <path
                            d={`M ${x(1797.5)} 745 Q ${x(1801.5)} 740 ${x(1803) - 30} 620`}
                            fill="none"
                            stroke={ROD}
                            strokeWidth={10}
                            strokeLinecap="round"
                        />
                        <path
                            d={`M ${x(1803) - 52} 628 L ${x(1803) - 22} 600 L ${x(1803) - 14} 642 Z`}
                            fill={ROD}
                        />
                    </Inn>
                    <Inn forsinkelse={0.4}>
                        <Kort
                            x={500}
                            y={660}
                            linjer={['Eierne kjøpte så mange', 'de kunne, mens det var lov']}
                            kant={ROD}
                        />
                    </Inn>
                </>
            )}
        </>
    );
}

function Handel({ beat }: { beat: number }) {
    const x = (ar: number) => 260 + ((ar - 1795) / (1852 - 1795)) * 1220;
    if (beat === 2) {
        return (
            <>
                <Overskrift tekst="Natten da forbudet kom" />
                <Kalender x={480} dato="31. desember 1802" ord="eid" />
                <Inn forsinkelse={0.4}>
                    <path
                        d="M 700 470 L 880 470"
                        stroke={TEKST}
                        strokeWidth={8}
                        strokeLinecap="round"
                    />
                    <path d="M 860 444 L 900 470 L 860 496 Z" fill={TEKST} />
                </Inn>
                <Inn forsinkelse={0.9}>
                    <Kalender x={1120} dato="1. januar 1803" ord="fortsatt eid" />
                </Inn>
            </>
        );
    }
    return (
        <>
            <Overskrift
                tekst={
                    beat === 0
                        ? 'Forbudet gjaldt handelen'
                        : 'Dansk Vestindia: slaveriet avskaffet 1848'
                }
            />
            <SporNavn />
            <Akse fra={1795} til={1852} merker={[1803, 1848]} x={x} />
            <line
                x1={x(1795)}
                y1={LOV_Y}
                x2={x(1852)}
                y2={LOV_Y}
                stroke="#334155"
                strokeWidth={4}
            />
            <LovSteg x={x(1803)} ar="1803" tekst="Handelen forbudt" />
            {beat >= 1 && <LovSteg x={x(1848)} ar="1848" tekst="Slaveriet forbudt" />}
            <Band
                x1={x(1795)}
                x2={beat >= 1 ? x(1848) : x(1852)}
                farge={VIRK}
                tekst="Mennesker er fortsatt eid"
            />
            {beat === 0 && (
                <Inn forsinkelse={1}>
                    <text
                        x={x(1803) + 30}
                        y={VIRK_Y + 100}
                        fontSize={34}
                        fontWeight={700}
                        fill={TEKST}
                    >
                        Eierskapet var ikke forbudt
                    </text>
                </Inn>
            )}
            {beat >= 1 && (
                <Inn forsinkelse={1}>
                    <text
                        x={x(1848) + 20}
                        y={VIRK_Y + 100}
                        textAnchor="end"
                        fontSize={34}
                        fontWeight={700}
                        fill={TEKST}
                    >
                        Koloniene i Karibia: avskaffet 1848
                    </text>
                </Inn>
            )}
        </>
    );
}

function Kalender({ x, dato, ord }: { x: number; dato: string; ord: string }) {
    return (
        <g>
            <rect x={x - 200} y={250} width={400} height={420} rx={20} fill="#ffffff" />
            <rect x={x - 200} y={250} width={400} height={80} rx={20} fill="#b91c1c" />
            <rect x={x - 200} y={300} width={400} height={30} fill="#b91c1c" />
            <text x={x} y={305} textAnchor="middle" fontSize={36} fontWeight={800} fill="#ffffff">
                {dato}
            </text>
            <text
                x={x}
                y={480}
                textAnchor="middle"
                fontSize={ord.length > 6 ? 54 : 76}
                fontWeight={900}
                fill="#0f172a"
            >
                {ord}
            </text>
            <text x={x} y={600} textAnchor="middle" fontSize={32} fontWeight={600} fill="#475569">
                samme menneske
            </text>
        </g>
    );
}

function Britisk({ beat }: { beat: number }) {
    const x = (ar: number) => 260 + ((ar - 1800) / (1846 - 1800)) * 1220;
    return (
        <>
            <Striper />
            <Overskrift
                tekst={
                    beat === 0
                        ? 'Storbritannia, 1807: handelen forbudt'
                        : beat === 1
                          ? '1833: slaveriet forbudt i koloniene'
                          : beat === 2
                            ? 'Men først en overgangstid'
                            : 'Underhuset, 26. juli 1833'
                }
            />
            <SporNavn />
            <Akse fra={1800} til={1846} merker={[1807, 1833]} x={x} />
            <line
                x1={x(1800)}
                y1={LOV_Y}
                x2={x(1846)}
                y2={LOV_Y}
                stroke="#334155"
                strokeWidth={4}
            />
            <LovSteg x={x(1807)} ar="1807" tekst="Handelen forbudt" />
            {beat >= 1 && <LovSteg x={x(1833)} ar="1833" tekst="Slaveriet forbudt" />}
            <Band
                x1={x(1800)}
                x2={beat >= 1 ? x(1833) : x(1846)}
                farge={VIRK}
                tekst="Fortsatt eid"
            />
            {beat >= 2 && (
                <g>
                    {/* Fire år sikkert, så en fade fram til seks: artikkelen sier «fire til seks år». */}
                    <motion.rect
                        x={x(1833) + 6}
                        y={VIRK_Y - 36}
                        height={72}
                        rx={10}
                        fill="url(#avsk-fade)"
                        initial={{ width: 0 }}
                        animate={{ width: x(1839) - x(1833) }}
                        transition={{ duration: 1.4 }}
                    />
                    <Inn forsinkelse={1}>
                        <Kort
                            x={x(1836)}
                            y={VIRK_Y + 130}
                            linjer={['Arbeid for de gamle', 'eierne, 4-6 år til']}
                            kant={VIRK}
                            fs={34}
                        />
                    </Inn>
                </g>
            )}
            {beat === 3 && (
                <Inn>
                    <Kort
                        x={x(1833) - 40}
                        y={490}
                        linjer={['Loven gjennom Underhuset', 'Wilberforce dør tre dager senere']}
                        kant={LOV}
                        fs={34}
                    />
                </Inn>
            )}
        </>
    );
}
