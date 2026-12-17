import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { Brikke } from './Brikke';
import { FARGE } from './felles';

/**
 * Melodier og knep, tegnet som noter i 2D (1600x900).
 *
 * «ledemotiv»: en kort melodi som henger på en person som et navneskilt, som kommer igjen,
 * som blir langsommere og mørkere, og som kom fra Wagners operaer.
 * «kjente»: den tunge marsjen til Darth Vader, og havet i Jaws der musikken varsler en hai
 * som ofte ikke kommer.
 * «verktoy»: verktøykassa: musikk som følger trinnene, strenger som plukkes, en skurrende
 * akkord ved et glass melk, og stillhet.
 * «forsok»: forsøket fra Roma: samme mann i tre ruter, med tre ulike lydspor.
 */

type Modus = 'ledemotiv' | 'kjente' | 'verktoy' | 'forsok';

function Vis({ nar, children, forsinkelse = 0 }: { nar: boolean; children: ReactNode; forsinkelse?: number }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: forsinkelse }}>
            {children}
        </motion.g>
    );
}

function Kort({
    x,
    y,
    tekst,
    str = 40,
    bakgrunn = '#ffffff',
    farge = '#0f172a',
    kant,
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    bakgrunn?: string;
    farge?: string;
    kant?: string;
}) {
    const b = tekst.length * str * 0.6 + 48;
    const h = str * 1.7;
    return (
        <g>
            <rect x={x - b / 2} y={y} width={b} height={h} rx={16} fill={bakgrunn} stroke={kant} strokeWidth={kant ? 5 : 0} />
            <text x={x} y={y + h / 2 + str * 0.36} textAnchor="middle" fontSize={str} fontWeight={700} fill={farge}>
                {tekst}
            </text>
        </g>
    );
}

/** Notelinjer med noter. `toner` er trinn fra nederste linje (0) og opp, i halve mellomrom. */
function Melodi({
    x,
    y,
    b,
    toner,
    farge,
    s = 1,
    linjer = true,
}: {
    x: number;
    y: number;
    b: number;
    toner: number[];
    farge: string;
    s?: number;
    linjer?: boolean;
}) {
    const mellom = 22 * s;
    const steg = b / (toner.length + 1);
    return (
        <g>
            {linjer &&
                [0, 1, 2, 3, 4].map((i) => (
                    <line key={i} x1={x} x2={x + b} y1={y - i * mellom} y2={y - i * mellom} stroke="#94a3b8" strokeWidth={3} />
                ))}
            {toner.map((t, i) => {
                const nx = x + steg * (i + 1);
                const ny = y - (t * mellom) / 2;
                return (
                    <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.18 }}>
                        <ellipse cx={nx} cy={ny} rx={14 * s} ry={10 * s} transform={`rotate(-20 ${nx} ${ny})`} fill={farge} />
                        <rect x={nx + 11 * s} y={ny - 62 * s} width={5 * s} height={62 * s} fill={farge} />
                    </motion.g>
                );
            })}
        </g>
    );
}

function Person({ x, y, farge, s = 1 }: { x: number; y: number; farge: string; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <circle cx={0} cy={-120} r={30} fill="#f1c9a5" />
            <rect x={-34} y={-88} width={68} height={100} rx={22} fill={farge} />
            <rect x={-28} y={12} width={22} height={60} rx={8} fill="#334155" />
            <rect x={6} y={12} width={22} height={60} rx={8} fill="#334155" />
        </g>
    );
}

const MOTIV = [2, 5, 7, 5, 9];
const MORKT = [-1, 2, 4, 2, 6];

/* ---------------------------------- LEDEMOTIV ---------------------------------- */

function Ledemotiv({ beat }: { beat: number }) {
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#f8fafc" />
            <Vis nar={beat === 0}>
                <Melodi x={300} y={470} b={1000} toner={MOTIV} farge={FARGE.person} s={1.6} />
                {['en person', 'et sted', 'en følelse'].map((t, i) => (
                    <Kort key={t} x={400 + i * 400} y={620} tekst={t} str={44} kant={FARGE.person} />
                ))}
            </Vis>
            <Vis nar={beat === 1}>
                {[300, 800, 1300].map((x, i) => (
                    <g key={x}>
                        <Person x={x} y={700} farge={FARGE.person} />
                        <Melodi x={x - 170} y={430} b={340} toner={MOTIV} farge={FARGE.person} s={0.8} />
                        <rect x={x - 95} y={630} width={190} height={44} rx={8} fill="#ffffff" stroke={FARGE.person} strokeWidth={4} />
                        <text x={x} y={662} textAnchor="middle" fontSize={26} fontWeight={800} fill={FARGE.person}>
                            {['Første gang', 'Igjen', 'Og igjen'][i]}
                        </text>
                    </g>
                ))}
            </Vis>
            <Vis nar={beat === 2}>
                <text x={420} y={260} textAnchor="middle" fontSize={40} fontWeight={800} fill={FARGE.person}>
                    Først
                </text>
                <Melodi x={170} y={480} b={500} toner={MOTIV} farge={FARGE.person} />
                <path d="M 720 420 L 860 420" stroke="#334155" strokeWidth={10} markerEnd="url(#pil-noter)" />
                <text x={1180} y={260} textAnchor="middle" fontSize={40} fontWeight={800} fill={FARGE.mork}>
                    Senere
                </text>
                <Melodi x={900} y={480} b={600} toner={MORKT} farge="#4c1d95" />
                <Kort x={1050} y={640} tekst="langsommere og mørkere" str={40} kant={FARGE.mork} />
                <Kort x={420} y={640} tekst="samme melodi" str={40} kant={FARGE.person} />
            </Vis>
            <Vis nar={beat >= 3}>
                <g transform={beat >= 4 ? 'translate(-200 60) scale(0.75)' : undefined}>
                    {/* Operascenen */}
                    <rect x={330} y={200} width={940} height={560} fill="#7f1d1d" />
                    <rect x={400} y={260} width={800} height={460} fill="#fde68a" />
                    <rect x={330} y={720} width={940} height={50} fill="#78350f" />
                    <Person x={600} y={640} farge="#2563eb" />
                    <Person x={1000} y={640} farge="#16a34a" />
                    <Melodi x={470} y={430} b={260} toner={MOTIV} farge="#2563eb" s={0.7} linjer={false} />
                    <Melodi x={870} y={430} b={260} toner={[7, 4, 2, 4, 0]} farge="#16a34a" s={0.7} linjer={false} />
                </g>
                {beat === 3 && <Kort x={800} y={790} tekst="Richard Wagner: melodier som følger personer i operaene" str={40} kant="#7f1d1d" />}
            </Vis>
            <Vis nar={beat >= 4}>
                <path d="M 1040 470 L 1130 470" stroke="#334155" strokeWidth={10} markerEnd="url(#pil-noter)" />
                <rect x={1170} y={290} width={360} height={360} rx={10} fill="#1f2937" />
                <Person x={1350} y={600} farge="#2563eb" s={0.9} />
                <Melodi x={1190} y={400} b={320} toner={MOTIV} farge="#93c5fd" s={0.7} linjer={false} />
                <Kort x={1350} y={690} tekst="Filmen" str={40} kant="#1f2937" />
                <Kort x={400} y={690} tekst="Operaen" str={40} kant="#7f1d1d" />
            </Vis>
        </g>
    );
}

/* ---------------------------------- KJENTE ---------------------------------- */

function Hav({ beat }: { beat: number }) {
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#bae6fd" />
            <rect x={0} y={520} width={1600} height={380} fill="#0369a1" />
            <path d={`M 0 520 ${Array.from({ length: 41 }, (_, i) => `Q ${i * 40 + 20} ${i % 2 ? 505 : 535} ${i * 40 + 40} 520`).join(' ')}`} fill="none" stroke="#e0f2fe" strokeWidth={6} />
            {/* Badeflåte, ingen mennesker i vannet */}
            <rect x={240} y={505} width={200} height={30} rx={6} fill="#fbbf24" />
            {beat === 1 && (
                <motion.polygon
                    points="0,0 60,-110 110,0"
                    fill="#334155"
                    initial={{ x: 1450, y: 540 }}
                    animate={{ x: 1150, y: 540 }}
                    transition={{ duration: 3, ease: 'easeOut' }}
                />
            )}
            {beat >= 1 && beat <= 2 && (
                <g>
                    <Kort x={800} y={640} tekst={beat === 1 ? 'Musikken varsler fare' : 'Musikken spiller, men ingen hai'} str={44} bakgrunn="#0f172a" farge="#ffffff" />
                </g>
            )}
        </g>
    );
}

function Kjente({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <g>
                <rect x={0} y={0} width={1600} height={900} fill="#0f172a" />
                <Kort x={800} y={200} tekst="Star Wars: Darth Vader" str={52} bakgrunn="#1e293b" farge="#ffffff" kant="#dc2626" />
                <Melodi x={250} y={560} b={1100} toner={[0, 0, 0, -2, 3, 0, -2, 3, 0]} farge="#f87171" s={1.4} />
                <Kort x={800} y={680} tekst="The Imperial March: tung marsj" str={44} bakgrunn="#dc2626" farge="#ffffff" />
            </g>
        );
    }
    if (beat <= 2) {
        return (
            <g>
                <Hav beat={beat} />
                {beat === 1 && <Kort x={800} y={180} tekst="Jaws (1975), Haisommer på norsk" str={46} kant="#0369a1" />}
                {beat === 2 && <Kort x={800} y={180} tekst="Falsk alarm" str={60} bakgrunn="#f59e0b" />}
            </g>
        );
    }
    return (
        <g>
            <Hav beat={beat} />
            {/* Spenningsmåleren */}
            <rect x={1300} y={170} width={120} height={560} rx={20} fill="#ffffff" stroke="#0f172a" strokeWidth={6} />
            <motion.rect x={1314} width={92} rx={14} fill="#dc2626" initial={{ y: 716, height: 0 }} animate={{ y: 230, height: 486 }} transition={{ duration: 2.4 }} />
            <Kort x={1360} y={760} tekst="Spenning" str={40} bakgrunn="#0f172a" farge="#ffffff" />
            <Kort x={660} y={200} tekst="Kommer den? Kommer den ikke?" str={44} kant="#dc2626" />
        </g>
    );
}

/* ---------------------------------- VERKTØY ---------------------------------- */

const VERKTOY = ['Følger bevegelsen', 'Plukker strenger', 'Skurrende akkord', 'Stillhet'];

function verktoyFor(beat: number) {
    if (beat <= 1) return 0;
    if (beat === 2) return 1;
    if (beat <= 4) return 2;
    return 3;
}

function Verktoy({ beat }: { beat: number }) {
    const aktiv = verktoyFor(beat);
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#fffbeb" />
            {/* Verktøykassa nederst: fire knep */}
            {VERKTOY.map((v, i) => (
                <g key={v} opacity={i <= aktiv ? 1 : 0.55}>
                    <rect x={70 + i * 370} y={770} width={350} height={80} rx={14} fill={i === aktiv ? '#b45309' : '#ffffff'} stroke="#b45309" strokeWidth={4} />
                    <text x={245 + i * 370} y={823} textAnchor="middle" fontSize={34} fontWeight={800} fill={i === aktiv ? '#ffffff' : '#78350f'}>
                        {`${i + 1}. ${v}`}
                    </text>
                </g>
            ))}
            {aktiv === 0 && (
                <g>
                    {[0, 1, 2, 3, 4].map((i) => (
                        <g key={i}>
                            <rect x={300 + i * 200} y={660 - i * 70} width={200} height={70 + i * 70} fill="#d6d3d1" stroke="#a8a29e" strokeWidth={3} />
                            <ellipse cx={400 + i * 200} cy={600 - i * 70} rx={18} ry={13} transform={`rotate(-20 ${400 + i * 200} ${600 - i * 70})`} fill={FARGE.musikk} />
                            <rect x={414 + i * 200} y={538 - i * 70} width={6} height={62} fill={FARGE.musikk} />
                        </g>
                    ))}
                    <Person x={1100} y={590 - 4 * 70 + 70} farge={FARGE.person} s={0.9} />
                    {beat === 1 && <Kort x={560} y={190} tekst="Mickey mousing: Disney, 1930-tallet" str={42} kant="#b45309" />}
                </g>
            )}
            {aktiv === 1 && (
                <g>
                    {/* Cello med strenger, en streng som plukkes og dirrer */}
                    <ellipse cx={560} cy={540} rx={170} ry={190} fill="#92400e" />
                    <ellipse cx={560} cy={330} rx={130} ry={140} fill="#92400e" />
                    <rect x={545} y={90} width={30} height={200} fill="#451a03" />
                    {[-27, -9, 9, 27].map((dx, i) => (
                        <path
                            key={dx}
                            d={i === 2 ? `M ${560 + dx} 120 Q ${560 + dx + 22} 420 ${560 + dx} 700` : `M ${560 + dx} 120 L ${560 + dx} 700`}
                            stroke="#fef3c7"
                            strokeWidth={4}
                            fill="none"
                        />
                    ))}
                    <circle cx={590} cy={420} r={22} fill="#f1c9a5" />
                    <Kort x={1150} y={300} tekst="Plukk, plukk, plukk" str={46} kant="#78350f" />
                    <Kort x={1150} y={430} tekst="Ofte i skrekkfilmer" str={42} bakgrunn="#1e293b" farge="#ffffff" />
                </g>
            )}
            {aktiv === 2 && (
                <g>
                    {/* Glasset med melk på et brett */}
                    <rect x={380} y={600} width={300} height={24} rx={8} fill="#a8a29e" />
                    <path d="M 470 360 L 590 360 L 575 600 L 485 600 Z" fill="#ffffff" stroke="#94a3b8" strokeWidth={6} />
                    <path d="M 474 400 L 586 400 L 575 600 L 485 600 Z" fill="#f8fafc" />
                    {/* Akkorden: mange toner tett i tett */}
                    <g transform="translate(760 0)">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <line key={i} x1={0} x2={260} y1={460 - i * 26} y2={460 - i * 26} stroke="#94a3b8" strokeWidth={3} />
                        ))}
                        {[0, 1, 2, 3, 4].map((i) => (
                            <ellipse key={i} cx={130 + (i % 2) * 30} cy={460 - i * 13 - 13} rx={16} ry={12} fill={FARGE.fare} />
                        ))}
                    </g>
                    <Kort x={1310} y={330} tekst="Flere toner samtidig" str={40} kant={FARGE.fare} />
                    {beat === 3 && <Kort x={800} y={190} tekst="Suspicion (1941): et glass melk" str={44} kant="#b45309" />}
                    {beat === 4 && (
                        <g>
                            <Kort x={530} y={190} tekst="Forgiftet?" str={46} bakgrunn="#1e293b" farge="#ffffff" />
                            <Kort x={1150} y={520} tekst="Nei: mistanken var feil" str={42} bakgrunn="#0d9488" farge="#ffffff" />
                            <path d="M 760 210 l 50 50 m 0 -50 l -50 50" stroke={FARGE.fare} strokeWidth={12} strokeLinecap="round" />
                        </g>
                    )}
                </g>
            )}
            {aktiv === 3 && (
                <g>
                    <text x={150} y={300} fontSize={40} fontWeight={800} fill="#0f172a">
                        Musikken
                    </text>
                    <path
                        d={`M 150 460 ${Array.from({ length: 30 }, (_, i) => `L ${150 + i * 20} ${460 + Math.sin(i * 0.9) * 70}`).join(' ')} L 750 460 L 1450 460`}
                        stroke={FARGE.musikk}
                        strokeWidth={8}
                        fill="none"
                    />
                    <Kort x={1100} y={540} tekst="Plutselig stille" str={48} bakgrunn="#0f172a" farge="#ffffff" />
                    <Kort x={1100} y={190} tekst="Du må se på bildet" str={42} kant="#b45309" />
                </g>
            )}
        </g>
    );
}

/* ---------------------------------- FORSØK ---------------------------------- */

const SPOR = [
    { navn: 'Bare lyd fra rommet', farge: '#64748b' },
    { navn: 'Urolig orkester', farge: FARGE.mork },
    { navn: 'Rolig, trist jazz', farge: '#b45309' },
];

function Gang({ x, uthev }: { x: number; uthev: boolean }) {
    return (
        <g>
            <rect x={x - 210} y={220} width={420} height={330} rx={12} fill="#e2e8f0" stroke={uthev ? '#f59e0b' : '#94a3b8'} strokeWidth={uthev ? 8 : 4} />
            <polygon points={`${x - 210},550 ${x - 60},380 ${x + 60},380 ${x + 210},550`} fill="#b9a27f" />
            <rect x={x - 60} y={260} width={120} height={120} fill="#cbd5e1" />
            <rect x={x + 120} y={250} width={50} height={170} fill="#e0f2fe" stroke="#94a3b8" strokeWidth={3} />
            <Person x={x - 20} y={470} farge={FARGE.person} s={0.6} />
        </g>
    );
}

function Forsok({ beat }: { beat: number }) {
    return (
        <g>
            <rect x={0} y={0} width={1600} height={900} fill="#f8fafc" />
            {[300, 800, 1300].map((x, i) => (
                <g key={x} opacity={beat === 1 && i !== 2 ? 0.35 : beat === 2 && i !== 1 ? 0.35 : 1}>
                    <Gang x={x} uthev={beat === 3} />
                    <rect x={x - 210} y={575} width={420} height={70} rx={14} fill={SPOR[i].farge} />
                    <text x={x} y={622} textAnchor="middle" fontSize={34} fontWeight={800} fill="#ffffff">
                        {SPOR[i].navn}
                    </text>
                </g>
            ))}
            <Vis nar={beat === 0}>
                <text x={1300} y={700} textAnchor="middle" fontSize={30} fill="#475569">
                    på piano
                </text>
                <text x={800} y={700} textAnchor="middle" fontSize={30} fill="#475569">
                    av Rakhmaninov
                </text>
            </Vis>
            <Vis nar={beat === 1}>
                <Kort x={1150} y={690} tekst="Mer medfølelse med mannen" str={36} kant="#b45309" />
                <Kort x={1150} y={785} tekst="Oftere: et godt minne" str={36} bakgrunn="#b45309" farge="#ffffff" />
            </Vis>
            <Vis nar={beat === 2}>
                <Kort x={800} y={700} tekst="Oftere: han planlegger noe" str={38} bakgrunn={FARGE.mork} farge="#ffffff" />
            </Vis>
            <Vis nar={beat === 3}>
                <Kort x={800} y={700} tekst="Samme mann, samme gang. Bare musikken er byttet." str={38} kant="#f59e0b" />
            </Vis>
        </g>
    );
}

const TITTEL: Record<Modus, (string | null)[]> = {
    ledemotiv: ['Ledemotiv: en kort melodi', 'Et navneskilt i musikk', 'Endret, men du kjenner den igjen', 'Ideen er eldre enn filmen', 'Filmkomponistene lånte ideen'],
    kjente: [null, 'Musikken varsler: haien kommer', 'Ofte kommer den ikke', 'Publikum sitter på nåler'],
    verktoy: ['Musikk som følger hver bevegelse', null, 'Strengene plukkes', 'En skurrende akkord', 'Musikk kan lure deg', 'Stillhet'],
    forsok: ['Samme klipp, tre lydspor', 'De som hørte jazz', 'De som hørte orkesteret', 'Alt annet var likt'],
};

export function FilmmusikkNoter({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus = props.modus ?? 'ledemotiv';
    const liste = TITTEL[modus];
    const tittel = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0">
            <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 w-full h-full">
                <defs>
                    <marker id="pil-noter" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#334155" />
                    </marker>
                </defs>
                {modus === 'ledemotiv' && <Ledemotiv beat={beat} />}
                {modus === 'kjente' && <Kjente beat={beat} />}
                {modus === 'verktoy' && <Verktoy beat={beat} />}
                {modus === 'forsok' && <Forsok beat={beat} />}
            </svg>
            <Brikke tekst={tittel} nokkel={`${modus}-${beat}`} tone={modus === 'kjente' ? 'mork' : 'lys'} />
        </div>
    );
}
