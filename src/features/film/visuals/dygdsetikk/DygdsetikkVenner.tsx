import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Overskrift, Tekst, Vis } from './felles';

/**
 * Vennskap i filmen om dygdsetikk.
 * «typer»: øde øy, mennesket som politisk dyr, de to bøkene og de tre typene vennskap.
 * «speil»: det gode vennskapet, vennen som et speil.
 */

type Modus = 'typer' | 'speil';

const GULL = '#d97706';

function Oy() {
    return (
        <g>
            <ellipse cx={800} cy={640} rx={520} ry={120} fill="#7dd3fc" opacity={0.6} />
            <ellipse cx={800} cy={600} rx={260} ry={70} fill="#fcd34d" />
            <line
                x1={930}
                y1={590}
                x2={960}
                y2={380}
                stroke="#92400e"
                strokeWidth={16}
                strokeLinecap="round"
            />
            {[-60, -20, 20, 60].map((a) => (
                <path
                    key={a}
                    d={`M 960 380 q ${a * 2} -30 ${a * 3} 30`}
                    fill="none"
                    stroke="#15803d"
                    strokeWidth={14}
                    strokeLinecap="round"
                />
            ))}
            <Figur x={760} y={600} farge="#2563eb" skala={1.2} />
        </g>
    );
}

function Bok({ x, y, tekst }: { x: number; y: number; tekst: string }) {
    return (
        <g>
            <rect x={x - 110} y={y - 300} width={220} height={300} rx={12} fill="#7c2d12" />
            <rect
                x={x - 96}
                y={y - 286}
                width={192}
                height={272}
                rx={8}
                fill="none"
                stroke="#fcd34d"
                strokeWidth={4}
            />
            <Tekst x={x} y={y - 140} str={36} farge="#fef3c7">
                {tekst}
            </Tekst>
        </g>
    );
}

interface Type {
    tittel: string;
    tekst: string;
    farge: string;
    tegn: 'mynt' | 'fest' | 'hjerte';
}

const TYPER: Type[] = [
    { tittel: 'Nyttig', tekst: 'varer ofte kort', farge: '#64748b', tegn: 'mynt' },
    { tittel: 'Nytelse', tekst: 'ofte over etter festen', farge: '#db2777', tegn: 'fest' },
    { tittel: 'Det gode', tekst: 'beundrer karakteren', farge: GULL, tegn: 'hjerte' },
];

function Tegn({ tegn, x, y }: { tegn: Type['tegn']; x: number; y: number }) {
    if (tegn === 'mynt')
        return (
            <g>
                <circle cx={x} cy={y} r={34} fill="#facc15" stroke="#a16207" strokeWidth={5} />
                <text
                    x={x}
                    y={y + 13}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={800}
                    fill="#a16207"
                >
                    kr
                </text>
            </g>
        );
    if (tegn === 'fest')
        return (
            <g>
                {[
                    [-40, '#f472b6'],
                    [0, '#60a5fa'],
                    [40, '#facc15'],
                ].map(([dx, f]) => (
                    <g key={String(dx)}>
                        <ellipse cx={x + Number(dx)} cy={y - 20} rx={22} ry={28} fill={String(f)} />
                        <line
                            x1={x + Number(dx)}
                            y1={y + 8}
                            x2={x}
                            y2={y + 60}
                            stroke="#475569"
                            strokeWidth={2}
                        />
                    </g>
                ))}
            </g>
        );
    return (
        <path
            d={`M ${x} ${y + 34} C ${x - 70} ${y - 10}, ${x - 40} ${y - 60}, ${x} ${y - 24} C ${x + 40} ${y - 60}, ${x + 70} ${y - 10}, ${x} ${y + 34} Z`}
            fill="#ef4444"
        />
    );
}

function Typer({ beat }: { beat: number }) {
    const overskrift = [
        'Ikke alene på en øde øy',
        'Mennesket: et politisk dyr',
        'To bøker i hovedverket om vennskap',
        'Tre typer vennskap',
        'Tre typer vennskap',
        'Tre typer vennskap',
    ][Math.min(beat, 5)];
    return (
        <g>
            {beat === 0 && (
                <Vis vis>
                    <Oy />
                    <Kort x={800} y={800} str={32} tekst="Etikk drives ikke alene" />
                </Vis>
            )}
            {beat === 1 && (
                <Vis vis>
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <motion.g
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.2 }}
                        >
                            <Figur
                                x={400 + i * 160}
                                y={600 + (i % 2) * 40}
                                farge={
                                    [
                                        '#2563eb',
                                        '#f97316',
                                        '#16a34a',
                                        '#7c3aed',
                                        '#dc2626',
                                        '#0891b2',
                                    ][i]
                                }
                                skala={1.1}
                            />
                        </motion.g>
                    ))}
                    <Kort
                        x={800}
                        y={760}
                        str={34}
                        tekst="Zoon politikon: sosialt og politisk samspill"
                        farge="#fef3c7"
                        kant={GULL}
                    />
                </Vis>
            )}
            {beat === 2 && (
                <Vis vis>
                    <Bok x={640} y={620} tekst="Vennskap" />
                    <Bok x={960} y={620} tekst="Vennskap" />
                    <Tekst x={800} y={240} str={34} farge="#44403c" vekt={700}>
                        Hovedverket: Den nikomakiske etikk
                    </Tekst>
                    <Kort x={800} y={760} str={32} tekst="Ingen ville valgt å leve uten venner" />
                </Vis>
            )}
            {beat >= 3 &&
                TYPER.map((t, i) => {
                    const x = 330 + i * 470;
                    const synlig = beat >= 3 + i;
                    if (!synlig) return null;
                    const fokus = beat === 3 + i;
                    return (
                        <motion.g
                            key={t.tittel}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: fokus ? 1 : 0.75 }}
                        >
                            <rect
                                x={x - 200}
                                y={180}
                                width={400}
                                height={620}
                                rx={28}
                                fill="#fff"
                                stroke={t.farge}
                                strokeWidth={fokus ? 8 : 4}
                            />
                            <Tekst x={x} y={260} str={44} farge={t.farge}>
                                {t.tittel}
                            </Tekst>
                            <Tegn tegn={t.tegn} x={x} y={360} />
                            <Figur x={x - 70} y={640} farge="#2563eb" skala={1.1} />
                            <Figur x={x + 70} y={640} farge="#f97316" skala={1.1} />
                            <Tekst x={x} y={730} str={30} farge="#44403c" vekt={700}>
                                {t.tekst}
                            </Tekst>
                        </motion.g>
                    );
                })}
            <Overskrift tekst={overskrift} />
        </g>
    );
}

function Speil({ beat }: { beat: number }) {
    const overskrift = ['Det gode vennskapet', 'En venn er som et speil', 'Gode relasjoner'][
        Math.min(beat, 2)
    ];
    return (
        <g>
            {beat === 0 && (
                <Vis vis>
                    {[0, 1, 2, 3].map((i) => (
                        <rect
                            key={i}
                            x={360 + i * 220}
                            y={700 - i * 110}
                            width={220}
                            height={110 + i * 110}
                            fill="#e7dcc6"
                            stroke="#cbb89a"
                            strokeWidth={3}
                        />
                    ))}
                    <Figur x={700} y={590} farge="#2563eb" skala={1} />
                    <Figur x={900} y={480} farge="#f97316" skala={1} />
                    <path
                        d="M 740 470 Q 800 420 860 400"
                        fill="none"
                        stroke={GULL}
                        strokeWidth={8}
                        strokeLinecap="round"
                    />
                    <Kort
                        x={800}
                        y={840}
                        str={32}
                        tekst="Hjelper hverandre å bli bedre mennesker"
                        farge="#fef3c7"
                        kant={GULL}
                    />
                </Vis>
            )}
            {beat === 1 && (
                <Vis vis>
                    <Figur x={520} y={680} farge="#2563eb" skala={1.6} />
                    <circle cx={540} cy={560} r={14} fill="#b91c1c" />
                    <Kort x={520} y={760} str={30} tekst="Du" />
                    <ellipse
                        cx={1080}
                        cy={470}
                        rx={210}
                        ry={290}
                        fill="#e0f2fe"
                        stroke={GULL}
                        strokeWidth={14}
                    />
                    <Figur x={1080} y={680} farge="#93c5fd" skala={1.6} />
                    <motion.circle
                        cx={1060}
                        cy={560}
                        r={22}
                        fill="none"
                        stroke="#b91c1c"
                        strokeWidth={6}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                    />
                    <Kort
                        x={1080}
                        y={810}
                        str={30}
                        tekst="Vennen viser deg feilene dine"
                        farge="#fef3c7"
                        kant={GULL}
                    />
                </Vis>
            )}
            {beat >= 2 && (
                <Vis vis>
                    {[
                        [520, '#2563eb'],
                        [700, '#f97316'],
                        [900, '#16a34a'],
                        [1080, '#7c3aed'],
                    ].map(([x, f], i) => (
                        <Figur key={i} x={Number(x)} y={640} farge={String(f)} skala={1.3} />
                    ))}
                    <path
                        d="M 560 520 L 660 520 M 740 520 L 860 520 M 940 520 L 1040 520"
                        stroke={GULL}
                        strokeWidth={12}
                        strokeLinecap="round"
                    />
                    <Kort
                        x={800}
                        y={760}
                        str={32}
                        tekst="Dygdsetikken: gode relasjoner er sentralt"
                        farge="#fef3c7"
                        kant={GULL}
                    />
                </Vis>
            )}
            <Overskrift tekst={overskrift} />
        </g>
    );
}

export function DygdsetikkVenner({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'typer';
    return <Flate>{modus === 'typer' ? <Typer beat={beat} /> : <Speil beat={beat} />}</Flate>;
}
