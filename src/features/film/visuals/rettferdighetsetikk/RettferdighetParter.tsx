import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Tekst, Vis } from './felles';
import { FONT } from './stil';

/**
 * Menneskene rundt reglene, i 2D. «tautrekk»: alle drar i reglene mot det som passer dem
 * selv, og den sterkeste gruppa vinner. «kontrakt»: samfunnskontrakten som et dokument alle
 * skriver under, og Rawls sitt slør over dem som skriver. «lykke»: utilitarismens sum, der et
 * lite mindretall ofres, sløret og skjoldet rundt mindretallet.
 */

type Modus = 'tautrekk' | 'kontrakt' | 'lykke';

/** Tilfeldig tall med frø, så bildet blir likt hver gang. */
function fro(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

function Skilt({ x, y, tekst }: { x: number; y: number; tekst: string }) {
    return (
        <motion.g
            initial={false}
            animate={{ x, y }}
            transition={{ type: 'spring', stiffness: 60, damping: 14 }}
        >
            <rect x={-12} y={40} width={24} height={150} fill="#78350f" />
            <rect
                x={-190}
                y={-60}
                width={380}
                height={110}
                rx={18}
                fill="#fffbeb"
                stroke="#78350f"
                strokeWidth={8}
            />
            <text
                x={0}
                y={10}
                textAnchor="middle"
                fontSize={44}
                fontWeight={900}
                fill="#78350f"
                style={FONT}
            >
                {tekst}
            </text>
        </motion.g>
    );
}

const PERSONER = [
    { id: 'rik', x: 230, y: 700, farge: '#ca8a04', linjer: ['Rik:', 'vil ha lav skatt'], fra: 1 },
    {
        id: 'ung',
        x: 570,
        y: 700,
        farge: '#0d9488',
        linjer: ['Ung og frisk:', 'tenker lite på alderdom'],
        fra: 2,
    },
    {
        id: 'syk',
        x: 1330,
        y: 700,
        farge: '#64748b',
        linjer: ['Syk eller arbeidsledig:', 'vil ha god hjelp'],
        fra: 1,
    },
];

function Tautrekk({ beat }: { beat: number }) {
    const sterkest = beat === 3;
    const skilt = sterkest ? { x: 930, y: 360 } : { x: 800, y: 330 };
    const feste = { x: skilt.x, y: skilt.y + 60 };
    const gruppe = [0, 1, 2, 3, 4].map((i) => ({ x: 800 + i * 52, y: 880 - (i % 2) * 18 }));
    return (
        <Flate bakgrunn="#f1ece2">
            <Tekst x={800} y={110} str={46} farge="#1e1b4b" vis={beat < 3}>
                Hva er rettferdige regler?
            </Tekst>
            <Tekst x={800} y={110} str={46} farge="#b91c1c" vis={beat === 3}>
                Rawls: den sterkeste gruppa får ofte bestemme
            </Tekst>
            <Tekst x={800} y={110} str={46} farge="#1e1b4b" vis={beat >= 4}>
                Regler som er rimelige for alle?
            </Tekst>
            {PERSONER.map((p) => {
                const dempet = beat >= 3;
                return (
                    <motion.g key={p.id} initial={false} animate={{ opacity: dempet ? 0.55 : 1 }}>
                        <motion.line
                            initial={false}
                            animate={{ x1: feste.x, y1: feste.y }}
                            x2={p.x + 30}
                            y2={p.y - 70}
                            stroke="#a16207"
                            strokeWidth={7}
                            strokeLinecap="round"
                        />
                        <Figur x={p.x} y={p.y} farge={p.farge} />
                        <Vis vis={beat >= p.fra}>
                            <text
                                x={p.x}
                                y={p.y + 55}
                                textAnchor="middle"
                                fontSize={36}
                                fontWeight={900}
                                fill="#1e293b"
                                style={FONT}
                            >
                                {p.linjer[0]}
                            </text>
                            <text
                                x={p.x}
                                y={p.y + 95}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={700}
                                fill="#334155"
                                style={FONT}
                            >
                                {p.linjer[1]}
                            </text>
                        </Vis>
                    </motion.g>
                );
            })}
            <Vis vis={sterkest}>
                {gruppe.map((g, i) => (
                    <line
                        key={`t${i}`}
                        x1={feste.x}
                        y1={feste.y}
                        x2={g.x + 20}
                        y2={g.y - 70}
                        stroke="#7f1d1d"
                        strokeWidth={6}
                        strokeLinecap="round"
                    />
                ))}
                {gruppe.map((g, i) => (
                    <Figur key={i} x={g.x} y={g.y} farge="#7f1d1d" skala={0.8} />
                ))}
            </Vis>
            <Skilt x={skilt.x} y={skilt.y} tekst={beat >= 4 ? 'Rimelig for alle?' : 'Reglene'} />
        </Flate>
    );
}

function Kontrakt({ beat }: { beat: number }) {
    const signerere = [0, 1, 2, 3, 4, 5].map((i) => ({
        x: 330 + i * 188,
        farge: ['#b45309', '#0f766e', '#4338ca', '#be123c', '#475569', '#65a30d'][i],
    }));
    return (
        <Flate bakgrunn="#efe8da">
            <Tekst x={800} y={90} str={46} farge="#1e1b4b">
                Samfunnskontrakten
            </Tekst>
            {/* Dokumentet */}
            <rect
                x={480}
                y={130}
                width={640}
                height={420}
                rx={14}
                fill="#fffdf5"
                stroke="#a8a08a"
                strokeWidth={5}
            />
            <text
                x={800}
                y={200}
                textAnchor="middle"
                fontSize={36}
                fontWeight={900}
                fill="#44403c"
                style={FONT}
            >
                Avtale
            </text>
            <text
                x={800}
                y={248}
                textAnchor="middle"
                fontSize={26}
                fontWeight={600}
                fill="#57534e"
                style={FONT}
            >
                om hvordan vi skal leve sammen
            </text>
            {[0, 1, 2].map((i) => (
                <rect
                    key={i}
                    x={540}
                    y={285 + i * 38}
                    width={520 - i * 60}
                    height={10}
                    rx={5}
                    fill="#d6d3d1"
                />
            ))}
            {/* Underskrifter */}
            {signerere.map((s, i) => (
                <Vis key={i} vis={beat >= 1}>
                    <path
                        d={`M ${520 + (i % 3) * 180} ${420 + Math.floor(i / 3) * 70} q 20 -30 40 0 t 40 0 t 40 -10`}
                        stroke={s.farge}
                        strokeWidth={5}
                        fill="none"
                        strokeLinecap="round"
                    />
                </Vis>
            ))}
            {signerere.map((s, i) => (
                <Figur key={i} x={s.x} y={850} farge={s.farge} skala={0.9} />
            ))}
            <Vis vis={beat === 1}>
                <Kort
                    x={800}
                    y={620}
                    tekst="Rousseau og andre: en avtale mellom menneskene"
                    str={32}
                />
            </Vis>
            <Vis vis={beat >= 2}>
                {/* Sløret faller over dem som skriver under */}
                <motion.path
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.82 }}
                    transition={{ duration: 1 }}
                    d="M 200 640 L 1400 640 L 1400 900 L 200 900 Z"
                    fill="#6d5fae"
                />
                {signerere.map((s, i) => (
                    <text
                        key={i}
                        x={s.x}
                        y={790}
                        textAnchor="middle"
                        fontSize={64}
                        fontWeight={900}
                        fill="#f5f3ff"
                        style={FONT}
                    >
                        ?
                    </text>
                ))}
                <Kort
                    x={800}
                    y={590}
                    tekst="Rawls: avtalen lages bak sløret"
                    str={34}
                    farge="#ede9fe"
                    kant="#6d5fae"
                />
            </Vis>
        </Flate>
    );
}

function Lykke({ beat }: { beat: number }) {
    const flertall = useMemo(
        () =>
            Array.from({ length: 220 }, (_, i) => {
                const a = fro(i) * Math.PI * 2;
                const r = Math.sqrt(fro(i + 500));
                return { x: 520 + Math.cos(a) * r * 330, y: 520 + Math.sin(a) * r * 200 };
            }),
        []
    );
    const mindretall = useMemo(
        () =>
            Array.from({ length: 26 }, (_, i) => {
                const a = fro(i + 900) * Math.PI * 2;
                const r = Math.sqrt(fro(i + 1300));
                return { x: 1050 + Math.cos(a) * r * 60, y: 560 + Math.sin(a) * r * 60 };
            }),
        []
    );
    const ofret = beat >= 1 && beat <= 3;
    const sum = beat === 0 ? 0.62 : beat === 1 ? 0.7 : 0.9;
    const mH = 520;
    return (
        <Flate bakgrunn="#f3f1ea">
            <Tekst x={700} y={110} str={44} farge="#1e1b4b" vis={beat === 0}>
                Utilitarismen: mest mulig lykke i sum
            </Tekst>
            <Tekst x={700} y={110} str={44} farge="#b91c1c" vis={beat === 1 || beat === 2}>
                Rawls: flertallet kan ofre et mindretall
            </Tekst>
            <Tekst x={700} y={110} str={44} farge="#4c1d95" vis={beat === 3}>
                Bak sløret: hva om du er der?
            </Tekst>
            <Tekst x={700} y={110} str={44} farge="#0f766e" vis={beat >= 4}>
                Rawls: rettighetene kommer først
            </Tekst>
            {flertall.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={11} fill="#16a34a" opacity={0.9} />
            ))}
            {mindretall.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={11} fill={ofret ? '#dc2626' : '#16a34a'} />
            ))}
            <Vis vis={beat === 3}>
                <motion.rect
                    x={0}
                    y={160}
                    width={1600}
                    height={740}
                    fill="#6d5fae"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.55 }}
                    transition={{ duration: 1 }}
                />
                <text
                    x={1050}
                    y={470}
                    textAnchor="middle"
                    fontSize={90}
                    fontWeight={900}
                    fill="#ffffff"
                    style={FONT}
                >
                    ?
                </text>
            </Vis>
            <Tekst x={520} y={790} str={34} farge="#14532d">
                Flertallet
            </Tekst>
            <Tekst x={1050} y={755} str={34} farge={ofret ? '#991b1b' : '#14532d'}>
                Et lite mindretall
            </Tekst>
            <Vis vis={beat >= 4}>
                <path
                    d="M 1050 440 L 1150 480 L 1140 600 Q 1110 670 1050 700 Q 990 670 960 600 L 950 480 Z"
                    fill="#99f6e4"
                    fillOpacity={0.35}
                    stroke="#0f766e"
                    strokeWidth={8}
                />
            </Vis>
            {/* Lykkemåleren */}
            <g opacity={beat >= 4 ? 0.35 : 1}>
                <rect
                    x={1350}
                    y={200}
                    width={110}
                    height={mH}
                    rx={20}
                    fill="#e2e8f0"
                    stroke="#94a3b8"
                    strokeWidth={4}
                />
                <motion.rect
                    x={1360}
                    width={90}
                    rx={14}
                    fill="#f59e0b"
                    initial={false}
                    animate={{ y: 210 + (mH - 20) * (1 - sum), height: (mH - 20) * sum }}
                    transition={{ duration: 1.2 }}
                />
                <text
                    x={1405}
                    y={770}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={800}
                    fill="#334155"
                    style={FONT}
                >
                    Lykke
                </text>
                <text
                    x={1405}
                    y={806}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={800}
                    fill="#334155"
                    style={FONT}
                >
                    i sum
                </text>
            </g>
            <Vis vis={beat === 2}>
                <Kort
                    x={1270}
                    y={170}
                    tekst="Summen blir høy"
                    str={30}
                    farge="#fef3c7"
                    kant="#f59e0b"
                />
            </Vis>
        </Flate>
    );
}

export function RettferdighetParter({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'tautrekk';
    if (modus === 'kontrakt') return <Kontrakt beat={beat} />;
    if (modus === 'lykke') return <Lykke beat={beat} />;
    return <Tautrekk beat={beat} />;
}
