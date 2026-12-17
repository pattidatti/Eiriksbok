import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Kort, Overskrift, Tekst, Vis } from './figurer';

/**
 * Tidslinjer. «fengsel»: fra arrestasjonen 7. juli 1851 til Høyesterett i 1855, med de
 * avhørte og de 149 dømte. «lang»: fra 1848 til i dag, med stemmeretten for menn i 1898,
 * kvinner i 1913 og alle over 18 år i dag.
 */

type Modus = 'fengsel' | 'lang';

const OVERSKRIFTER: Record<Modus, string[]> = {
    fengsel: [
        '1851: frustrasjonen vokser',
        '7. juli 1851: arrestert',
        'Flere hundre avhørt',
        'Våren 1854: dommen',
        '1855: Høyesterett',
        'Fire år i varetekt',
    ],
    lang: [
        'På kort sikt: tapte alt',
        'Allmenn stemmerett for menn: 1898',
        'Noe nytt i Norge',
        'De som kom etter',
        'I dag',
    ],
};

/** Frøet tilfeldighet, så skyen ser lik ut hver gang. */
function fro(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

const AKSE_Y = 600;
const ar = (a: number) => 200 + (a - 1851) * 300;

function Fengsel({ beat }: { beat: number }) {
    return (
        <>
            <line x1={150} y1={AKSE_Y} x2={1480} y2={AKSE_Y} stroke="#334155" strokeWidth={6} />
            {[1851, 1852, 1853, 1854, 1855].map((a) => (
                <g key={a}>
                    <line
                        x1={ar(a)}
                        y1={AKSE_Y - 14}
                        x2={ar(a)}
                        y2={AKSE_Y + 14}
                        stroke="#334155"
                        strokeWidth={5}
                    />
                    <text
                        x={ar(a)}
                        y={AKSE_Y + 56}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={800}
                        fill="#334155"
                    >
                        {a}
                    </text>
                </g>
            ))}
            <Vis nar={beat === 0}>
                <Kort
                    x={560}
                    y={220}
                    linjer={['Noen utsendinger:', 'det er nesten', 'revolusjon hjemme']}
                    kant="#b45309"
                />
                <Kort
                    x={1150}
                    y={250}
                    linjer={['Revolusjon:', 'opprør for å velte', 'makthaverne']}
                    kant="#475569"
                    str={34}
                />
            </Vis>
            <Vis nar={beat >= 1}>
                <circle
                    cx={ar(1851.5)}
                    cy={AKSE_Y}
                    r={18}
                    fill="#dc2626"
                    stroke="#fff"
                    strokeWidth={4}
                />
                <Tekst x={ar(1851.5)} y={AKSE_Y + 120} str={32} farge="#991b1b">
                    Thrane arrestert
                </Tekst>
            </Vis>
            <Vis nar={beat === 1}>
                <Kort
                    x={ar(1851.5) + 80}
                    y={230}
                    linjer={['Mange andre ledere', 'ble også tatt']}
                    kant="#dc2626"
                />
            </Vis>
            <Vis nar={beat === 2}>
                {Array.from({ length: 420 }, (_, i) => {
                    const v = fro(i) * Math.PI * 2;
                    const r = Math.sqrt(fro(i + 900));
                    return (
                        <circle
                            key={i}
                            cx={ar(1852.4) + Math.cos(v) * r * 300}
                            cy={380 + Math.sin(v) * r * 120}
                            r={6}
                            fill="#475569"
                            opacity={0.75}
                        />
                    );
                })}
                <Kort x={ar(1852.4)} y={170} linjer={['Flere hundre avhørt']} kant="#475569" />
            </Vis>
            <Vis nar={beat >= 3}>
                <circle
                    cx={ar(1854.3)}
                    cy={AKSE_Y}
                    r={18}
                    fill="#7c2d12"
                    stroke="#fff"
                    strokeWidth={4}
                />
                <Tekst x={ar(1854.3) + 40} y={AKSE_Y + 120} str={32} farge="#7c2d12" anker="end">
                    Dom: 149 dømt
                </Tekst>
            </Vis>
            <Vis nar={beat === 3}>
                <g>
                    {Array.from({ length: 149 }, (_, i) => (
                        <g
                            key={i}
                            transform={`translate(${520 + (i % 15) * 40} ${200 + Math.floor(i / 15) * 34})`}
                        >
                            <circle cx={0} cy={-18} r={7} fill="#7c2d12" />
                            <rect x={-8} y={-10} width={16} height={18} rx={5} fill="#7c2d12" />
                        </g>
                    ))}
                    <Tekst x={1240} y={340} str={44} farge="#7c2d12" anker="start">
                        149
                    </Tekst>
                    <Tekst x={1240} y={390} str={32} farge="#7c2d12" anker="start">
                        dømte
                    </Tekst>
                </g>
            </Vis>
            <Vis nar={beat >= 4}>
                <circle
                    cx={ar(1855)}
                    cy={AKSE_Y}
                    r={20}
                    fill="#1e3a8a"
                    stroke="#fff"
                    strokeWidth={4}
                />
                <Tekst x={ar(1855) - 20} y={AKSE_Y + 120} str={32} farge="#1e3a8a" anker="start">
                    Høyesterett
                </Tekst>
                <Kort
                    x={1060}
                    y={190}
                    linjer={['Thrane: fire år', 'på tukthus', '= fengsel med', 'hardt arbeid']}
                    kant="#1e3a8a"
                />
            </Vis>
            <Vis nar={beat === 5}>
                <motion.rect
                    x={ar(1851.5)}
                    y={AKSE_Y + 160}
                    height={64}
                    rx={12}
                    fill="#57534e"
                    initial={{ width: 0 }}
                    animate={{ width: ar(1855.5) - ar(1851.5) }}
                    transition={{ duration: 1.6 }}
                />
                <text
                    x={ar(1853.2)}
                    y={AKSE_Y + 204}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#ffffff"
                >
                    allerede fire år i varetekt
                </text>
                <Kort
                    x={470}
                    y={230}
                    linjer={['Varetekt:', 'i fengsel mens', 'han ventet på dommen']}
                    kant="#57534e"
                    str={34}
                />
            </Vis>
        </>
    );
}

const lx = (a: number | 'idag') => {
    if (a === 'idag') return 1440;
    return 150 + (a - 1848) * 14.5;
};

function Lang({ beat }: { beat: number }) {
    const Y = 640;
    return (
        <>
            <line x1={120} y1={Y} x2={1260} y2={Y} stroke="#334155" strokeWidth={6} />
            {/* Brudd i aksen: sikksakk før «i dag». */}
            <path
                d={`M 1260 ${Y} l 20 -22 l 24 44 l 24 -44 l 20 22 L 1490 ${Y}`}
                fill="none"
                stroke="#334155"
                strokeWidth={6}
            />
            {[1848, 1898, 1913].map((a) => (
                <g key={a}>
                    <line
                        x1={lx(a)}
                        y1={Y - 14}
                        x2={lx(a)}
                        y2={Y + 14}
                        stroke="#334155"
                        strokeWidth={5}
                    />
                    <text
                        x={lx(a)}
                        y={Y + 56}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={800}
                        fill="#334155"
                    >
                        {a}
                    </text>
                </g>
            ))}
            <text
                x={lx('idag')}
                y={Y + 56}
                textAnchor="middle"
                fontSize={36}
                fontWeight={800}
                fill="#334155"
            >
                i dag
            </text>
            {/* Thranebevegelsen 1848-1851. */}
            <rect
                x={lx(1848)}
                y={Y - 22}
                width={lx(1851) - lx(1848)}
                height={44}
                rx={8}
                fill="#991b1b"
            />
            <Tekst x={lx(1848) - 20} y={Y + 120} str={30} farge="#991b1b" anker="start">
                Thranebevegelsen
            </Tekst>
            <Vis nar={beat === 0}>
                <Kort
                    x={600}
                    y={230}
                    linjer={['Ingen av de ti kravene', 'ble oppfylt', 'Lederne i fengsel']}
                    kant="#991b1b"
                />
            </Vis>
            <Vis nar={beat >= 1}>
                <circle cx={lx(1898)} cy={Y} r={20} fill="#0d9488" stroke="#fff" strokeWidth={4} />
            </Vis>
            <Vis nar={beat === 1}>
                <path
                    d={`M ${lx(1851)} ${Y - 60} Q ${lx(1851)} ${Y - 90} ${lx(1851) + 30} ${Y - 90} L ${lx(1898) - 30} ${Y - 90} Q ${lx(1898)} ${Y - 90} ${lx(1898)} ${Y - 60}`}
                    fill="none"
                    stroke="#0d9488"
                    strokeWidth={6}
                />
                <Tekst x={(lx(1851) + lx(1898)) / 2} y={Y - 110} str={38} farge="#0f766e">
                    nesten 50 år
                </Tekst>
                <Kort
                    x={lx(1898)}
                    y={200}
                    linjer={['1898: stemmerett', 'for alle voksne menn']}
                    kant="#0d9488"
                />
            </Vis>
            <Vis nar={beat === 2}>
                {[
                    { t: 'organisere seg', s: 'Figurer' },
                    { t: 'velge egne ledere', s: 'Leder' },
                    { t: 'egen avis', s: 'Avis' },
                    { t: 'stille krav', s: 'Krav' },
                ].map((k, i) => (
                    <motion.g
                        key={k.t}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.5 }}
                    >
                        <rect
                            x={130 + i * 345}
                            y={190}
                            width={315}
                            height={300}
                            rx={24}
                            fill="#ffffff"
                            stroke="#991b1b"
                            strokeWidth={5}
                        />
                        <g transform={`translate(${287 + i * 345} 360)`}>
                            {k.s === 'Figurer' && (
                                <>
                                    <Figur x={-60} y={60} farge="#57534e" skala={1} />
                                    <Figur x={0} y={60} farge="#6b6359" skala={1} />
                                    <Figur x={60} y={60} farge="#7c4a1e" skala={1} />
                                </>
                            )}
                            {k.s === 'Leder' && (
                                <>
                                    <Figur x={0} y={60} farge="#991b1b" skala={1.2} />
                                </>
                            )}
                            {k.s === 'Avis' && (
                                <>
                                    <rect
                                        x={-70}
                                        y={-100}
                                        width={140}
                                        height={170}
                                        fill="#fbf7ea"
                                        stroke="#78716c"
                                        strokeWidth={4}
                                    />
                                    {[0, 1, 2, 3, 4].map((r) => (
                                        <line
                                            key={r}
                                            x1={-50}
                                            y1={-60 + r * 28}
                                            x2={50}
                                            y2={-60 + r * 28}
                                            stroke="#a8a29e"
                                            strokeWidth={8}
                                            strokeLinecap="round"
                                        />
                                    ))}
                                </>
                            )}
                            {k.s === 'Krav' && (
                                <>
                                    <rect
                                        x={-60}
                                        y={-110}
                                        width={120}
                                        height={160}
                                        rx={6}
                                        fill="#fbf3dc"
                                        stroke="#a16207"
                                        strokeWidth={4}
                                    />
                                    {[0, 1, 2, 3].map((r) => (
                                        <line
                                            key={r}
                                            x1={-40}
                                            y1={-75 + r * 32}
                                            x2={40}
                                            y2={-75 + r * 32}
                                            stroke="#a16207"
                                            strokeWidth={7}
                                            strokeLinecap="round"
                                        />
                                    ))}
                                </>
                            )}
                        </g>
                        <text
                            x={287 + i * 345}
                            y={465}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={800}
                            fill="#0f172a"
                        >
                            {k.t}
                        </text>
                    </motion.g>
                ))}
            </Vis>
            <Vis nar={beat === 3}>
                <motion.path
                    d={`M ${lx(1851) + 20} ${Y - 40} Q 600 ${Y - 300} 900 ${Y - 300}`}
                    fill="none"
                    stroke="#991b1b"
                    strokeWidth={8}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.4 }}
                />
                <Kort
                    x={1130}
                    y={250}
                    linjer={['Senere arbeiderbevegelser', 'og fagforeninger']}
                    kant="#991b1b"
                />
                <Tekst x={1130} y={480} str={40} farge="#7f1d1d">
                    Sammen står vi sterkere
                </Tekst>
            </Vis>
            <Vis nar={beat >= 4}>
                <circle cx={lx(1913)} cy={Y} r={20} fill="#9f1239" stroke="#fff" strokeWidth={4} />
                <circle
                    cx={lx('idag')}
                    cy={Y}
                    r={22}
                    fill="#0d9488"
                    stroke="#fff"
                    strokeWidth={4}
                />
            </Vis>
            <Vis nar={beat === 4}>
                <Kort
                    x={820}
                    y={240}
                    linjer={['1913:', 'kvinner får', 'stemmerett']}
                    kant="#9f1239"
                />
                <Kort
                    x={1330}
                    y={240}
                    linjer={['I dag: alle', 'over 18 år', 'kvinner og menn,', 'rike og fattige']}
                    kant="#0d9488"
                />
            </Vis>
        </>
    );
}

export function ThraneTid({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'fengsel';
    const liste = OVERSKRIFTER[modus];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f1ede4' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'fengsel' ? <Fengsel beat={beat} /> : <Lang beat={beat} />}
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
