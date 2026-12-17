import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Kort, Kryss, Overskrift, Vis } from './figurer';

/**
 * Papirene i saken. «krav»: petisjonen til kongen med ti linjer, der seks av kravene fylles
 * inn. «protokoll»: Høyesteretts påstand om et revolusjonsvedtak, og boka der vedtaket ikke
 * finnes.
 */

type Modus = 'krav' | 'protokoll';

const OVERSKRIFTER: Record<Modus, string[]> = {
    krav: [
        'Petisjonen til kongen',
        'Stemmerett',
        'Husmenn og skoler',
        'Rettssaker og korn',
        'Militærtjeneste',
        'Forsiktige krav',
    ],
    protokoll: ['Hva mente Høyesterett?', 'Fantes vedtaket?', 'En oppdiktet forbrytelse'],
};

/** Seks av de ti kravene, og beaten de dukker opp. Rekkefølgen er ikke petisjonens. */
const KRAV: { tekst: string; fra: number }[] = [
    { tekst: 'Stemmerett for alle voksne menn', fra: 1 },
    { tekst: 'Se på hvordan husmennene har det', fra: 2 },
    { tekst: 'Bedre skoler for vanlige folks barn', fra: 2 },
    { tekst: 'Like regler for fattige og rike i retten', fra: 3 },
    { tekst: 'Fjern tollen på korn', fra: 3 },
    { tekst: 'Militærtjeneste for alle', fra: 4 },
];

function Krav({ beat }: { beat: number }) {
    const x0 = 110;
    const b = 860;
    return (
        <>
            <rect
                x={x0}
                y={140}
                width={b}
                height={730}
                rx={8}
                fill="#fbf3dc"
                stroke="#a16207"
                strokeWidth={4}
            />
            <text
                x={x0 + b / 2}
                y={200}
                textAnchor="middle"
                fontSize={40}
                fontWeight={800}
                fill="#0f172a"
                fontFamily="Georgia, serif"
            >
                Til Kongen: ti krav
            </text>
            {Array.from({ length: 10 }, (_, i) => {
                const k = KRAV[i];
                const vist = k && beat >= k.fra;
                const ny = k && beat === k.fra;
                const y = 262 + i * 56;
                return (
                    <g key={i}>
                        <circle
                            cx={x0 + 46}
                            cy={y - 10}
                            r={9}
                            fill={vist ? '#991b1b' : '#d6d3d1'}
                        />
                        {vist ? (
                            <motion.text
                                x={x0 + 74}
                                y={y}
                                fontSize={33}
                                fontWeight={ny ? 800 : 600}
                                fill={ny ? '#991b1b' : '#1f2937'}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.6 }}
                            >
                                {k.tekst}
                            </motion.text>
                        ) : (
                            <line
                                x1={x0 + 74}
                                y1={y - 10}
                                x2={x0 + b - 60}
                                y2={y - 10}
                                stroke="#d6d3d1"
                                strokeWidth={8}
                                strokeLinecap="round"
                            />
                        )}
                    </g>
                );
            })}
            {/* Underskrifter nederst. */}
            {Array.from({ length: 18 }, (_, i) => (
                <path
                    key={i}
                    d={`M ${x0 + 40 + (i % 6) * 135} ${812 + Math.floor(i / 6) * 18} q 15 -12 30 0 t 30 0 t 30 0`}
                    fill="none"
                    stroke="#57534e"
                    strokeWidth={2.5}
                />
            ))}
            <Vis nar={beat === 0}>
                <Kort
                    x={1280}
                    y={260}
                    linjer={['Petisjon:', 'et skriftlig krav', 'med mange', 'underskrifter']}
                    kant="#a16207"
                />
            </Vis>
            <Vis nar={beat >= 1 && beat <= 4}>
                <Kort
                    x={1280}
                    y={300}
                    linjer={['Her ser du', 'seks av', 'de ti kravene']}
                    kant="#475569"
                />
            </Vis>
            <Vis nar={beat === 5}>
                <Kort
                    x={1280}
                    y={220}
                    linjer={['Thrane ville', 'fjerne fattigdommen,', 'ikke rikdommen']}
                    kant="#991b1b"
                />
                <Kort x={1280} y={520} linjer={['Forsiktige krav']} kant="#0d9488" />
            </Vis>
        </>
    );
}

function Protokoll({ beat }: { beat: number }) {
    const apen = beat >= 1;
    return (
        <>
            {/* Høyesteretts påstand til venstre. */}
            <Kort
                x={400}
                y={beat === 0 ? 300 : 190}
                linjer={['Høyesterett mente:', 'Lilletinget vedtok', 'en revolusjon']}
                kant="#1e3a8a"
                str={beat === 0 ? 44 : 36}
            />
            {/* Boka med Lilletingets vedtak. */}
            <g transform="translate(1110 0)">
                {apen ? (
                    <>
                        <rect
                            x={-380}
                            y={200}
                            width={370}
                            height={420}
                            rx={8}
                            fill="#fbf3dc"
                            stroke="#78716c"
                            strokeWidth={4}
                        />
                        <rect
                            x={10}
                            y={200}
                            width={370}
                            height={420}
                            rx={8}
                            fill="#fbf3dc"
                            stroke="#78716c"
                            strokeWidth={4}
                        />
                        <text
                            x={-195}
                            y={410}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={800}
                            fill="#991b1b"
                        >
                            Ingen
                        </text>
                        <text
                            x={-195}
                            y={460}
                            textAnchor="middle"
                            fontSize={32}
                            fontWeight={800}
                            fill="#991b1b"
                        >
                            revolusjonsvedtak
                        </text>
                        <text
                            x={0}
                            y={665}
                            textAnchor="middle"
                            fontSize={34}
                            fontWeight={800}
                            fill="#44403c"
                        >
                            Lilletingets papirer
                        </text>
                    </>
                ) : (
                    <>
                        <rect x={-180} y={260} width={360} height={460} rx={10} fill="#7c2d12" />
                        <text
                            x={0}
                            y={470}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={800}
                            fill="#fcd34d"
                        >
                            Høyesterett:
                        </text>
                        <text
                            x={0}
                            y={520}
                            textAnchor="middle"
                            fontSize={36}
                            fontWeight={800}
                            fill="#fcd34d"
                        >
                            et vedtak?
                        </text>
                    </>
                )}
            </g>
            <Vis nar={beat >= 1} forsinkelse={0.6}>
                <rect
                    x={170}
                    y={430}
                    width={460}
                    height={200}
                    rx={20}
                    fill="#ffffff"
                    stroke="#dc2626"
                    strokeWidth={5}
                />
                <text
                    x={400}
                    y={500}
                    textAnchor="middle"
                    fontSize={36}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    Et revolusjonsvedtak?
                </text>
                <text
                    x={400}
                    y={580}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={700}
                    fill="#991b1b"
                >
                    Historikere: fantes ikke
                </text>
                <Kryss x={630} y={430} r={40} />
            </Vis>
            <Vis nar={beat === 2}>
                <rect x={110} y={700} width={1380} height={160} rx={24} fill="#1e293b" />
                <text
                    x={800}
                    y={775}
                    textAnchor="middle"
                    fontSize={50}
                    fontWeight={800}
                    fill="#ffffff"
                    fontFamily="Georgia, serif"
                >
                    «en oppdiktet forbrytelse»
                </text>
                <text
                    x={800}
                    y={830}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={600}
                    fill="#cbd5e1"
                >
                    Mona Ringvej, historiker
                </text>
            </Vis>
        </>
    );
}

export function ThraneDokument({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'krav';
    const liste = OVERSKRIFTER[modus];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#e9e2d0' }}>
            <svg
                viewBox="0 0 1600 900"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'krav' ? <Krav beat={beat} /> : <Protokoll beat={beat} />}
            </svg>
            <Overskrift tekst={liste[Math.min(beat, liste.length - 1)]} />
        </div>
    );
}
