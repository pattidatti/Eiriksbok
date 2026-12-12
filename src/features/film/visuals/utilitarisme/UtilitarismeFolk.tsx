import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Figur, Flate, Kort, Merke, Overskrift, Tekst, Vis } from './felles';
import { FONT } from './stil';

/**
 * Mennesker og valg i filmen om utilitarisme.
 * «frihet»: Mill, flertallet og mindretallet, hvert sitt liv og skadeprinsippet.
 * «praksis»: triage på sykehuset og traseen for en ny vei.
 * «regler»: handlingsutilitarisme mot regelutilitarisme, med løgnen som eksempel.
 * «kritikk»: løgn og drap som regnestykke, flertallets diktatur, for mye krav og ukjent framtid.
 */

type Modus = 'frihet' | 'praksis' | 'regler' | 'kritikk';

const GRONN = '#15803d';
const ROD = '#b91c1c';
const FARGER = ['#dc2626', '#2563eb', '#16a34a', '#ca8a04', '#9333ea', '#ea580c', '#0891b2'];

/** Tett, utellbar mengde: små hoder og kropper i et felt. Frøet gjør den lik hver gang. */
function Mengde({
    x,
    y,
    b,
    h,
    antall,
    farge = '#64748b',
}: {
    x: number;
    y: number;
    b: number;
    h: number;
    antall: number;
    farge?: string;
}) {
    const prikker = Array.from({ length: antall }, (_, i) => {
        const a = Math.sin(i * 12.9898) * 43758.5453;
        const c = Math.sin(i * 78.233) * 12543.123;
        return [x + (a - Math.floor(a)) * b, y + (c - Math.floor(c)) * h] as const;
    }).sort((p, q) => p[1] - q[1]);
    return (
        <g>
            {prikker.map(([px, py], i) => (
                <g key={i}>
                    <path d={`M ${px - 13} ${py + 30} Q ${px} ${py + 4} ${px + 13} ${py + 30} Z`} fill={farge} />
                    <circle cx={px} cy={py} r={9} fill="#e0b98a" stroke={farge} strokeWidth={1.5} />
                </g>
            ))}
        </g>
    );
}

/* ----------------------------------------------------------------- frihet */

const STIER = [
    'M 760 760 C 820 620 700 520 760 380 S 860 240 820 200',
    'M 960 760 C 900 640 1060 560 1000 420 S 900 300 960 220',
    'M 1160 760 C 1220 660 1120 560 1200 440 S 1300 300 1240 220',
    'M 1360 760 C 1300 640 1420 520 1360 400 S 1300 280 1380 230',
];

function Frihet({ beat }: { beat: number }) {
    const overskrift = ['Mill: Bare legge sammen lykke?', 'Om friheten, 1859', 'Skadeprinsippet', 'Mills nytte-argument'][
        Math.min(beat, 3)
    ];
    return (
        <>
            <Vis vis={beat === 0}>
                <Mengde x={200} y={300} b={640} h={420} antall={150} />
                <Kort x={520} y={800} tekst="Flertallet" str={40} />
                <motion.g initial={{ x: 0 }} animate={{ x: 40 }} transition={{ duration: 1.2 }}>
                    <path d="M 880 520 L 1020 520" stroke={ROD} strokeWidth={14} markerEnd="url(#pilRod)" />
                </motion.g>
                <Mengde x={1120} y={430} b={200} h={150} antall={7} farge="#7c3aed" />
                <Kort x={1220} y={680} tekst="Mindretallet" str={40} farge="#f5f3ff" kant="#7c3aed" />
                <Kort x={1220} y={790} tekst="kan bli undertrykt" str={34} farge={ROD} kant={ROD} tekstFarge="#fff" />
            </Vis>
            <Vis vis={beat >= 1 && beat <= 2}>
                {/* Boka */}
                <g>
                    <rect x={170} y={260} width={330} height={440} rx={14} fill="#7f1d1d" />
                    <rect x={190} y={280} width={290} height={400} rx={8} fill="none" stroke="#fcd34d" strokeWidth={4} />
                    <text x={335} y={430} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fde68a" style={FONT}>
                        Om
                    </text>
                    <text x={335} y={495} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fde68a" style={FONT}>
                        friheten
                    </text>
                    <text x={335} y={580} textAnchor="middle" fontSize={36} fontWeight={700} fill="#fde68a" style={FONT}>
                        Mill, 1859
                    </text>
                </g>
                {STIER.map((d, i) => (
                    <g key={i} opacity={beat === 2 && i < 2 ? 0.35 : 1}>
                        <motion.path
                            d={d}
                            stroke={FARGER[i + 1]}
                            strokeWidth={10}
                            fill="none"
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.6, delay: i * 0.3 }}
                        />
                        <Figur x={Number(d.split(' ')[1])} y={800} farge={FARGER[i + 1]} skala={0.6} />
                    </g>
                ))}
                {beat === 1 && <Kort x={1060} y={860} tekst="Hvert menneske former sitt eget liv" str={34} />}
            </Vis>
            <Vis vis={beat === 2}>
                {/* To som kan skade hverandre: staten står imellom */}
                <Kort x={1040} y={205} tekst="Staten kan gripe inn for å hindre skade" str={34} farge="#1e3a8a" kant="#1e3a8a" tekstFarge="#fff" />
                <g>
                    <path d="M 1150 470 L 1235 470" stroke={ROD} strokeWidth={10} markerEnd="url(#pilRod)" />
                    <rect x={1250} y={390} width={40} height={160} rx={10} fill="#1e3a8a" />
                    <Merke x={1270} y={330} ok={false} r={34} />
                </g>
                <Kort x={800} y={860} tekst="Hvordan du lever: ikke statens sak" str={34} />
            </Vis>
            <Vis vis={beat >= 3}>
                <rect x={150} y={230} width={600} height={500} rx={30} fill="#e5e7eb" stroke="#9ca3af" strokeWidth={4} />
                {Array.from({ length: 20 }, (_, i) => (
                    <Figur key={i} x={230 + (i % 5) * 110} y={330 + Math.floor(i / 5) * 110} farge="#6b7280" skala={0.5} />
                ))}
                <Kort x={450} y={800} tekst="Tvang og ensretting" str={40} farge="#4b5563" kant="#4b5563" tekstFarge="#fff" />
                <rect x={850} y={230} width={600} height={500} rx={30} fill="#fefce8" stroke="#ca8a04" strokeWidth={4} />
                {Array.from({ length: 20 }, (_, i) => {
                    const a = Math.sin(i * 7.3) * 30;
                    return (
                        <Figur
                            key={i}
                            x={930 + (i % 5) * 110 + a}
                            y={330 + Math.floor(i / 5) * 110 + (i % 3) * 8}
                            farge={FARGER[i % FARGER.length]}
                            skala={0.45 + (i % 3) * 0.06}
                        />
                    );
                })}
                <Kort x={1150} y={800} tekst="Frihet og mangfold: lykkeligere" str={38} farge="#ca8a04" kant="#ca8a04" tekstFarge="#fff" />
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

/* ---------------------------------------------------------------- praksis */

function Sykehus({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x} y={y} width={420} height={380} rx={10} fill="#f8fafc" stroke="#94a3b8" strokeWidth={4} />
            {[0, 1, 2].map((r) =>
                [0, 1, 2, 3].map((c) => (
                    <rect key={`${r}${c}`} x={x + 40 + c * 92} y={y + 120 + r * 70} width={60} height={40} rx={4} fill="#bfdbfe" />
                ))
            )}
            <rect x={x + 160} y={y + 20} width={100} height={80} rx={10} fill="#2563eb" />
            <text x={x + 210} y={y + 82} textAnchor="middle" fontSize={64} fontWeight={800} fill="#fff" style={FONT}>
                H
            </text>
            <rect x={x - 10} y={y + 300} width={80} height={80} fill="#475569" />
        </g>
    );
}

function Hus({ x, y }: { x: number; y: number }) {
    return (
        <g>
            <rect x={x - 34} y={y - 40} width={68} height={50} fill="#fef3c7" stroke="#92400e" strokeWidth={3} />
            <path d={`M ${x - 44} ${y - 38} L ${x} ${y - 78} L ${x + 44} ${y - 38} Z`} fill="#b45309" />
        </g>
    );
}

function Praksis({ beat }: { beat: number }) {
    const overskrift = [
        'Sykehus under en storulykke',
        'Triage: hvem får behandling først?',
        'Hjelp først til dem med størst sjanse',
        'Den nye veien: hvor skal den gå?',
        'Noen få må tåle ulempene',
    ][Math.min(beat, 4)];
    const syk = beat <= 2;
    return (
        <>
            <Vis vis={syk}>
                <Sykehus x={1040} y={300} />
            </Vis>
            <Vis vis={beat === 0}>
                <Mengde x={160} y={420} b={760} h={300} antall={110} />
                <motion.path d="M 900 600 L 1010 600" stroke="#0f172a" strokeWidth={10} markerEnd="url(#pil)" />
            </Vis>
            <Vis vis={beat === 1 || beat === 2}>
                {/* Tre grupper med lapper */}
                {[
                    { y: 300, farge: ROD, tekst: 'Først', n: 14, ute: beat === 2 },
                    { y: 500, farge: '#ca8a04', tekst: 'Vent', n: 24, ute: false },
                    { y: 700, farge: '#64748b', tekst: 'Vent', n: 24, ute: false },
                ].map((g, i) => (
                    <g key={i}>
                        <motion.g animate={{ x: g.ute ? 280 : 0, opacity: g.ute ? 0.25 : 1 }} transition={{ duration: 1.4 }}>
                            <Mengde x={200} y={g.y - 40} b={560} h={60} antall={g.n} farge={g.farge} />
                        </motion.g>
                        <Kort x={110} y={g.y} tekst={g.tekst} str={34} farge={g.farge} kant={g.farge} tekstFarge="#fff" />
                    </g>
                ))}
            </Vis>
            <Vis vis={beat === 2}>
                <Kort x={1250} y={185} tekst="Størst sjanse til å overleve" str={34} farge={ROD} kant={ROD} tekstFarge="#fff" />
                <Kort x={600} y={860} tekst="Andre må vente, og kanskje lide mer" str={34} />
            </Vis>
            <Vis vis={beat >= 3}>
                <rect x={80} y={150} width={1440} height={720} rx={30} fill="#d9e8c4" />
                {/* Elv og skog */}
                <path d="M 640 150 C 600 400 760 560 700 870" stroke="#7fb3d5" strokeWidth={40} fill="none" />
                {[
                    [380, 280],
                    [460, 330],
                    [1050, 700],
                    [1130, 650],
                    [980, 280],
                ].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={34} fill="#4d7c3a" />
                ))}
                {/* Byene */}
                <circle cx={220} cy={520} r={48} fill="#475569" />
                <Tekst x={220} y={620} str={34}>
                    By
                </Tekst>
                <circle cx={1380} cy={520} r={48} fill="#475569" />
                <Tekst x={1380} y={620} str={34}>
                    By
                </Tekst>
                {/* To mulige traseer */}
                <path d="M 260 520 C 500 220 1000 220 1340 520" stroke="#94a3b8" strokeWidth={14} strokeDasharray="22 18" fill="none" />
                <motion.path
                    d="M 260 520 C 600 600 1000 460 1340 520"
                    stroke="#1f2937"
                    strokeWidth={22}
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.6 }}
                />
                <Kort x={800} y={760} tekst="Færrest ulykker, raskest for flest" str={36} farge="#1f2937" kant="#1f2937" tekstFarge="#fff" />
            </Vis>
            <Vis vis={beat >= 4}>
                {[920, 1010].map((x) => (
                    <g key={x}>
                        <Hus x={x} y={470} />
                        {[0, 1].map((k) => (
                            <path
                                key={k}
                                d={`M ${x - 30 - k * 16} ${y0(k)} Q ${x} ${y0(k) - 22 - k * 10} ${x + 30 + k * 16} ${y0(k)}`}
                                stroke={ROD}
                                strokeWidth={5}
                                fill="none"
                            />
                        ))}
                    </g>
                ))}
                <Kort x={1100} y={300} tekst="Noen få huseiere: støy eller flytte" str={34} farge={ROD} kant={ROD} tekstFarge="#fff" />
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

function y0(k: number) {
    return 380 - k * 18;
}

/* ----------------------------------------------------------------- regler */

function Regler({ beat }: { beat: number }) {
    const overskrift = ['To former for utilitarisme', 'Handlingsutilitarisme', 'Regelutilitarisme', 'Regelutilitarisme'][
        Math.min(beat, 3)
    ];
    const venstre = beat === 0 || beat === 1;
    const hoyre = beat === 0 || beat >= 2;
    return (
        <>
            <g opacity={venstre ? 1 : 0.25}>
                <rect x={100} y={170} width={640} height={680} rx={30} fill="#ffffff" stroke="#2563eb" strokeWidth={5} />
                <Tekst x={420} y={250} str={38} farge="#1e3a8a">
                    Handlingsutilitarisme
                </Tekst>
                <Tekst x={420} y={300} str={30} vekt={600} farge="#334155">
                    hver handling for seg
                </Tekst>
                {beat === 1 && (
                    <>
                        <Kort x={420} y={400} tekst="Akkurat denne løgnen" str={36} farge="#eff6ff" kant="#2563eb" />
                        <motion.rect
                            x={380}
                            width={80}
                            fill={GRONN}
                            rx={8}
                            initial={{ y: 700, height: 0 }}
                            animate={{ y: 500, height: 200 }}
                            transition={{ duration: 1, delay: 0.5 }}
                        />
                        <Tekst x={420} y={740} str={28} vekt={700}>
                            Løgnen
                        </Tekst>
                        <motion.rect
                            x={540}
                            width={80}
                            fill="#86efac"
                            rx={8}
                            initial={{ y: 700, height: 0 }}
                            animate={{ y: 620, height: 80 }}
                            transition={{ duration: 1, delay: 0.8 }}
                        />
                        <Tekst x={580} y={740} str={28} vekt={700}>
                            Sannheten
                        </Tekst>
                        <Kort x={420} y={800} tekst="Da er det riktig å lyve" str={36} farge={GRONN} kant={GRONN} tekstFarge="#fff" />
                    </>
                )}
            </g>
            <g opacity={hoyre ? 1 : 0.25}>
                <rect x={860} y={170} width={640} height={680} rx={30} fill="#ffffff" stroke="#9333ea" strokeWidth={5} />
                <Tekst x={1180} y={250} str={38} farge="#581c87">
                    Regelutilitarisme
                </Tekst>
                <Tekst x={1180} y={300} str={30} vekt={600} farge="#334155">
                    hvilken regel gir mest nytte?
                </Tekst>
                {beat >= 2 && (
                    <>
                        <Kort x={1040} y={400} tekst="Lyv aldri" str={36} farge="#faf5ff" kant="#9333ea" />
                        <Kort x={1330} y={400} tekst="Løgn er lov" str={36} farge="#faf5ff" kant="#9333ea" />
                    </>
                )}
                {beat >= 3 && (
                    <>
                        <motion.rect
                            x={1000}
                            width={80}
                            fill={GRONN}
                            rx={8}
                            initial={{ y: 700, height: 0 }}
                            animate={{ y: 470, height: 230 }}
                            transition={{ duration: 1 }}
                        />
                        <motion.rect
                            x={1290}
                            width={80}
                            fill="#86efac"
                            rx={8}
                            initial={{ y: 700, height: 0 }}
                            animate={{ y: 600, height: 100 }}
                            transition={{ duration: 1, delay: 0.3 }}
                        />
                        <Kort x={1180} y={780} tekst="Da er det galt å lyve" str={36} farge={ROD} kant={ROD} tekstFarge="#fff" />
                    </>
                )}
            </g>
            {beat >= 3 && (
                <Tekst x={1180} y={350} str={28} vekt={700} farge="#7e22ce">
                    Hvis lyv aldri gir mest nytte:
                </Tekst>
            )}
            {beat >= 3 && (
                <Tekst x={1560} y={885} str={24} farge="#64748b" anker="end" vekt={600}>
                    Tenkt eksempel
                </Tekst>
            )}
            <Overskrift tekst={overskrift} />
        </>
    );
}

/* ---------------------------------------------------------------- kritikk */

function Kritikk({ beat }: { beat: number }) {
    const overskrift = [
        'Bare konsekvensene teller?',
        'Flertallets diktatur',
        'Krever teorien for mye?',
        'Hva skjer om ti år? Om hundre?',
    ][Math.min(beat, 3)];
    return (
        <>
            <Vis vis={beat === 0}>
                <rect x={560} y={260} width={480} height={420} rx={30} fill="#334155" />
                <rect x={600} y={300} width={400} height={110} rx={12} fill="#a7f3d0" />
                <Tekst x={800} y={372} str={40} farge="#064e3b">
                    Best resultat?
                </Tekst>
                {[0, 1, 2].map((r) =>
                    [0, 1, 2, 3].map((c) => (
                        <rect key={`${r}${c}`} x={610 + c * 98} y={440 + r * 70} width={80} height={52} rx={8} fill="#64748b" />
                    ))
                )}
                <Kort x={330} y={400} tekst="Løgn" str={44} />
                <Kort x={330} y={540} tekst="Drap" str={44} />
                <path d="M 430 470 L 545 470" stroke="#0f172a" strokeWidth={8} markerEnd="url(#pil)" />
                <path d="M 1055 470 L 1160 470" stroke="#0f172a" strokeWidth={8} markerEnd="url(#pil)" />
                <Kort x={1310} y={470} tekst="Tillatt?" str={50} farge={ROD} kant={ROD} tekstFarge="#fff" />
                <Kort x={800} y={790} tekst="Kritikere: Det bryter med det vi føler er rett" str={34} />
            </Vis>
            <Vis vis={beat === 1}>
                {/* Vekten tipper mot den tunge siden: flertallet */}
                <line x1={800} y1={330} x2={800} y2={780} stroke="#475569" strokeWidth={14} />
                <path d="M 700 800 L 900 800 L 800 760 Z" fill="#475569" />
                <g transform="rotate(-10 800 330)">
                    <line x1={340} y1={330} x2={1260} y2={330} stroke="#475569" strokeWidth={14} />
                    <rect x={170} y={480} width={340} height={30} rx={10} fill="#64748b" />
                    <line x1={340} y1={330} x2={200} y2={480} stroke="#94a3b8" strokeWidth={4} />
                    <line x1={340} y1={330} x2={480} y2={480} stroke="#94a3b8" strokeWidth={4} />
                    <rect x={1090} y={480} width={340} height={30} rx={10} fill="#64748b" />
                    <line x1={1260} y1={330} x2={1120} y2={480} stroke="#94a3b8" strokeWidth={4} />
                    <line x1={1260} y1={330} x2={1400} y2={480} stroke="#94a3b8" strokeWidth={4} />
                    <Mengde x={190} y={380} b={300} h={70} antall={45} />
                    <Mengde x={1220} y={420} b={80} h={30} antall={3} farge="#7c3aed" />
                </g>
                <Kort x={330} y={640} tekst="Flertallet" str={38} />
                <Kort x={1270} y={500 - 60} tekst="En liten minoritet" str={34} farge="#f5f3ff" kant="#7c3aed" />
                <Kort x={800} y={860} tekst="Regnestykket kan havne på undertrykkelsens side" str={32} farge={ROD} kant={ROD} tekstFarge="#fff" />
            </Vis>
            <Vis vis={beat === 2}>
                <Figur x={520} y={700} farge="#2563eb" skala={1.6} />
                <Hus x={330} y={720} />
                {[0, 1, 2, 3].map((i) => (
                    <motion.g
                        key={i}
                        initial={{ x: 0, opacity: 1 }}
                        animate={{ x: 420 + i * 40, opacity: 1 }}
                        transition={{ duration: 1.4, delay: 0.4 + i * 0.4 }}
                    >
                        <circle cx={600} cy={460 + i * 40} r={24} fill="#eab308" stroke="#a16207" strokeWidth={4} />
                    </motion.g>
                ))}
                <Mengde x={1100} y={420} b={340} h={300} antall={60} />
                <Kort x={800} y={820} tekst="Plikt å ofre egen velferd når det hjelper andre mer?" str={32} />
            </Vis>
            <Vis vis={beat >= 3}>
                <defs>
                    <linearGradient id="taake" x1="0" x2="1">
                        <stop offset="0" stopColor="#f4efe6" stopOpacity={0} />
                        <stop offset="1" stopColor="#f4efe6" stopOpacity={1} />
                    </linearGradient>
                </defs>
                <path d="M 120 820 C 500 760 800 560 1500 420" stroke="#57534e" strokeWidth={60} fill="none" />
                <Figur x={260} y={790} farge="#2563eb" skala={0.9} />
                <rect x={900} y={150} width={700} height={750} fill="url(#taake)" />
                <Kort x={760} y={520} tekst="Om ti år?" str={40} />
                <Kort x={1180} y={340} tekst="Om hundre år?" str={40} />
                <Tekst x={1420} y={300} str={110} farge="#94a3b8">
                    ?
                </Tekst>
            </Vis>
            <Overskrift tekst={overskrift} />
        </>
    );
}

export function UtilitarismeFolk({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'frihet';
    return (
        <Flate bakgrunn="#f4efe6">
            <defs>
                <marker id="pil" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#0f172a" />
                </marker>
                <marker id="pilRod" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill={ROD} />
                </marker>
            </defs>
            {modus === 'frihet' && <Frihet beat={beat} />}
            {modus === 'praksis' && <Praksis beat={beat} />}
            {modus === 'regler' && <Regler beat={beat} />}
            {modus === 'kritikk' && <Kritikk beat={beat} />}
        </Flate>
    );
}
