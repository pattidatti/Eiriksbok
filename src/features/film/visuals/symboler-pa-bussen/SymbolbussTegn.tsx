import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Tegnene i 2D. «hverdag»: tegn som peker til noe mer (hjerte, rødt lys, flagg, skilt) og til
 * slutt korset som peker til en tro. «religioner»: religionenes tegn, ett om gangen.
 * «khanda»: Om som en hellig lyd, og khanda som settes sammen av tre deler. «samme»: det samme
 * korset betyr ulike ting for to mennesker.
 */

type Modus = 'hverdag' | 'religioner' | 'khanda' | 'samme';

const B = 1600;
const H = 900;

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    return (
        <AnimatePresence>
            {nar && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {children}
                </motion.g>
            )}
        </AnimatePresence>
    );
}

/* ---------- Glyfer, sentrert i (0, 0), omtrent s høye ---------- */

function Kors({ s, farge }: { s: number; farge: string }) {
    const t = s * 0.16;
    return (
        <g fill={farge}>
            <rect x={-t / 2} y={-s / 2} width={t} height={s} rx={t * 0.15} />
            <rect x={-s * 0.32} y={-s * 0.24} width={s * 0.64} height={t} rx={t * 0.15} />
        </g>
    );
}

function Krusifiks({ s }: { s: number }) {
    return (
        <g>
            <Kors s={s} farge="#92400e" />
            {/* Jesus-figuren: hode, kropp og armer langs tverrbjelken */}
            <circle cx={0} cy={-s * 0.3} r={s * 0.055} fill="#fde68a" />
            <path
                d={`M ${-s * 0.27} ${-s * 0.17} L 0 ${-s * 0.13} L ${s * 0.27} ${-s * 0.17} M 0 ${-s * 0.13} L 0 ${s * 0.14} L ${-s * 0.02} ${s * 0.3}`}
                stroke="#fde68a"
                strokeWidth={s * 0.05}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
        </g>
    );
}

function Halvmane({ s, farge }: { s: number; farge: string }) {
    const r = s * 0.42;
    const d = 0.36 * r;
    const r2 = 0.82 * r;
    const x = (r * r - r2 * r2 + d * d) / (2 * d);
    const y = Math.sqrt(r * r - x * x);
    const stjerne = Array.from({ length: 10 }, (_, i) => {
        const a = (-90 + i * 36) * (Math.PI / 180);
        const rr = i % 2 === 0 ? s * 0.13 : s * 0.055;
        return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
    }).join(' ');
    return (
        <g transform={`translate(${-s * 0.06} 0)`}>
            <path
                d={`M ${x} ${-y} A ${r} ${r} 0 1 0 ${x} ${y} A ${r2} ${r2} 0 1 1 ${x} ${-y} Z`}
                fill={farge}
            />
            <polygon points={stjerne} fill={farge} transform={`translate(${s * 0.3} 0)`} />
        </g>
    );
}

function Davidsstjerne({ s, farge }: { s: number; farge: string }) {
    const r = s * 0.48;
    const tre = (start: number) =>
        [0, 1, 2]
            .map((i) => {
                const a = ((start + i * 120) * Math.PI) / 180;
                return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
            })
            .join(' ');
    return (
        <g fill="none" stroke={farge} strokeWidth={r * 0.15} strokeLinejoin="round">
            <polygon points={tre(-90)} />
            <polygon points={tre(90)} />
        </g>
    );
}

function Hjul({ s, farge }: { s: number; farge: string }) {
    const r = s * 0.42;
    return (
        <g stroke={farge} fill="none" strokeLinecap="round">
            <circle r={r} strokeWidth={s * 0.07} />
            <circle r={s * 0.09} strokeWidth={s * 0.05} />
            {Array.from({ length: 8 }, (_, i) => {
                const a = (i * 45 * Math.PI) / 180;
                return (
                    <line
                        key={i}
                        x1={Math.cos(a) * s * 0.11}
                        y1={Math.sin(a) * s * 0.11}
                        x2={Math.cos(a) * r}
                        y2={Math.sin(a) * r}
                        strokeWidth={s * 0.045}
                    />
                );
            })}
            {Array.from({ length: 8 }, (_, i) => {
                const a = (i * 45 * Math.PI) / 180;
                return (
                    <circle
                        key={`k${i}`}
                        cx={Math.cos(a) * r * 1.12}
                        cy={Math.sin(a) * r * 1.12}
                        r={s * 0.03}
                        fill={farge}
                        stroke="none"
                    />
                );
            })}
        </g>
    );
}

/** Om, tegnet som strek (ingen skrifttype trengs). */
function Om({ s, farge }: { s: number; farge: string }) {
    const k = s / 200;
    return (
        <g
            transform={`scale(${k})`}
            stroke={farge}
            fill="none"
            strokeWidth={17}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M -70 -48 C -40 -82 20 -70 14 -32 C 10 -8 -14 -2 -34 -2 C 4 -2 36 18 28 54 C 20 90 -40 92 -72 58" />
            <path d="M 10 -4 C 64 -26 104 20 84 66 C 72 92 44 88 40 70" />
            <path d="M 24 -96 Q 56 -70 92 -96" />
            <circle cx={58} cy={-118} r={9} fill={farge} stroke="none" />
        </g>
    );
}

/** Khanda: sverdet i midten, jernringen og de to sverdene på sidene. */
function KhandaSverd({ s, farge }: { s: number; farge: string }) {
    const k = s / 340;
    return (
        <g transform={`scale(${k})`}>
            <polygon points="0,-175 18,-140 14,80 0,96 -14,80 -18,-140" fill={farge} />
            <line
                x1={0}
                y1={-150}
                x2={0}
                y2={74}
                stroke="#0f172a"
                strokeOpacity={0.35}
                strokeWidth={4}
            />
            <rect x={-42} y={92} width={84} height={14} rx={5} fill="#fbbf24" />
            <rect x={-8} y={106} width={16} height={44} rx={4} fill="#fbbf24" />
            <circle cx={0} cy={158} r={11} fill="#fbbf24" />
        </g>
    );
}

function KhandaRing({ s, farge }: { s: number; farge: string }) {
    const k = s / 340;
    return <circle cx={0} cy={8 * k} r={92 * k} fill="none" stroke={farge} strokeWidth={24 * k} />;
}

function KhandaSider({ s, farge }: { s: number; farge: string }) {
    const k = s / 340;
    return (
        <g transform={`scale(${k})`} fill="none" strokeLinecap="round">
            {[-1, 1].map((side) => (
                <g key={side} transform={`scale(${side} 1)`}>
                    <path
                        d="M 62 168 C -60 150 -168 60 -150 -110"
                        stroke={farge}
                        strokeWidth={15}
                    />
                    <path d="M 62 168 L 104 182" stroke="#fbbf24" strokeWidth={16} />
                    <line x1={52} y1={152} x2={66} y2={184} stroke="#fbbf24" strokeWidth={9} />
                </g>
            ))}
        </g>
    );
}

function Khanda({ s, deler }: { s: number; deler: number }) {
    return (
        <g>
            {deler >= 3 && <KhandaSider s={s} farge="#e2e8f0" />}
            {deler >= 2 && <KhandaRing s={s} farge="#94a3b8" />}
            {deler >= 1 && <KhandaSverd s={s} farge="#e2e8f0" />}
        </g>
    );
}

/* ---------- Hverdagstegn ---------- */

function Hjerte({ s }: { s: number }) {
    const k = s / 100;
    return (
        <path
            transform={`scale(${k})`}
            d="M 0 38 C -60 -4 -48 -52 -18 -48 C -6 -46 0 -36 0 -28 C 0 -36 6 -46 18 -48 C 48 -52 60 -4 0 38 Z"
            fill="#e11d48"
        />
    );
}

function Lyskryss({ s }: { s: number }) {
    const k = s / 100;
    return (
        <g transform={`scale(${k})`}>
            <rect x={-20} y={-50} width={40} height={100} rx={10} fill="#1f2937" />
            <circle cx={0} cy={-28} r={11} fill="#ef4444" />
            <circle cx={0} cy={0} r={11} fill="#4b5563" />
            <circle cx={0} cy={28} r={11} fill="#4b5563" />
        </g>
    );
}

function Flagg({ s }: { s: number }) {
    const k = s / 100;
    return (
        <g transform={`scale(${k})`}>
            <line x1={-46} y1={-44} x2={-46} y2={50} stroke="#475569" strokeWidth={5} />
            <rect x={-44} y={-42} width={88} height={64} fill="#ba0c2f" />
            <rect x={-44} y={-16} width={88} height={14} fill="#ffffff" />
            <rect x={-24} y={-42} width={14} height={64} fill="#ffffff" />
            <rect x={-44} y={-12} width={88} height={6} fill="#00205b" />
            <rect x={-20} y={-42} width={6} height={64} fill="#00205b" />
        </g>
    );
}

function Skilt({ s }: { s: number }) {
    const k = s / 100;
    return (
        <g transform={`scale(${k})`}>
            <circle r={44} fill="#1d4ed8" stroke="#ffffff" strokeWidth={5} />
            <path
                d="M 0 30 L 0 -20 M -18 -2 L 0 -24 L 18 -2"
                stroke="#ffffff"
                strokeWidth={9}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </g>
    );
}

function Overskrift({ tekst, lys = false }: { tekst: string; lys?: boolean }) {
    return (
        <AnimatePresence mode="wait">
            <motion.text
                key={tekst}
                x={B / 2}
                y={92}
                textAnchor="middle"
                fontSize={50}
                fontWeight={800}
                fill={lys ? '#f8fafc' : '#0f172a'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
            >
                {tekst}
            </motion.text>
        </AnimatePresence>
    );
}

function Par({
    x,
    y,
    b,
    glyf,
    betyr,
    aktiv,
    dempet,
}: {
    x: number;
    y: number;
    b: number;
    glyf: ReactNode;
    betyr: string;
    aktiv: boolean;
    dempet: boolean;
}) {
    return (
        <motion.g animate={{ opacity: dempet ? 0.4 : 1 }} transition={{ duration: 0.5 }}>
            <rect
                x={x - b / 2}
                y={y - 80}
                width={b}
                height={160}
                rx={28}
                fill="#ffffff"
                stroke={aktiv ? '#f59e0b' : '#cbd5e1'}
                strokeWidth={aktiv ? 6 : 3}
            />
            <g transform={`translate(${x - b / 2 + 110} ${y})`}>{glyf}</g>
            <path
                d={`M ${x - b / 2 + 200} ${y} L ${x - b / 2 + 270} ${y} M ${x - b / 2 + 252} ${y - 16} L ${x - b / 2 + 272} ${y} L ${x - b / 2 + 252} ${y + 16}`}
                stroke="#64748b"
                strokeWidth={6}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <text
                x={x - b / 2 + 300}
                y={y + 14}
                fontSize={40}
                fontWeight={700}
                fill={betyr === '?' ? '#94a3b8' : '#0f172a'}
            >
                {betyr}
            </text>
        </motion.g>
    );
}

function Hverdag({ beat }: { beat: number }) {
    const demp = beat >= 3;
    return (
        <>
            <Overskrift
                tekst={
                    beat >= 3
                        ? 'Et religiøst symbol virker på samme måte'
                        : 'Et tegn som står for noe mer'
                }
            />
            <Par
                x={420}
                y={250}
                b={720}
                glyf={<Hjerte s={120} />}
                betyr={beat >= 1 ? 'kjærlighet' : '?'}
                aktiv={beat <= 1}
                dempet={demp}
            />
            <Vis nar={beat >= 1}>
                <Par
                    x={1180}
                    y={250}
                    b={720}
                    glyf={<Lyskryss s={120} />}
                    betyr="stopp"
                    aktiv={beat === 1}
                    dempet={demp}
                />
            </Vis>
            <Vis nar={beat >= 2}>
                <Par
                    x={420}
                    y={460}
                    b={720}
                    glyf={<Flagg s={120} />}
                    betyr="et land"
                    aktiv={beat === 2}
                    dempet={demp}
                />
                <Par
                    x={1180}
                    y={460}
                    b={720}
                    glyf={<Skilt s={120} />}
                    betyr="hva du skal gjøre"
                    aktiv={beat === 2}
                    dempet={demp}
                />
            </Vis>
            <Vis nar={beat >= 3}>
                <Par
                    x={800}
                    y={710}
                    b={1120}
                    glyf={<Kors s={130} farge="#92400e" />}
                    betyr="en tro og fortellingene bak den"
                    aktiv
                    dempet={false}
                />
            </Vis>
        </>
    );
}

/* ---------- Religionenes tegn ---------- */

const KORT: {
    navn: string;
    tro: string;
    fra: number;
    x: number;
    y: number;
    glyf: (s: number) => ReactNode;
}[] = [
    {
        navn: 'Korset',
        tro: 'kristendommen',
        fra: 0,
        x: 230,
        y: 320,
        glyf: (s) => <Kors s={s} farge="#92400e" />,
    },
    {
        navn: 'Krusifiks',
        tro: 'kors med Jesus-figur',
        fra: 1,
        x: 610,
        y: 320,
        glyf: (s) => <Krusifiks s={s} />,
    },
    {
        navn: 'Halvmånen',
        tro: 'med stjerne: islam',
        fra: 2,
        x: 990,
        y: 320,
        glyf: (s) => <Halvmane s={s} farge="#0f766e" />,
    },
    {
        navn: 'Davidsstjernen',
        tro: 'jødisk symbol',
        fra: 3,
        x: 1370,
        y: 320,
        glyf: (s) => <Davidsstjerne s={s} farge="#1d4ed8" />,
    },
    {
        navn: 'Hjulet',
        tro: 'buddhismen',
        fra: 4,
        x: 420,
        y: 680,
        glyf: (s) => <Hjul s={s} farge="#b45309" />,
    },
    {
        navn: 'Om',
        tro: 'hinduismen',
        fra: 5,
        x: 800,
        y: 680,
        glyf: (s) => <Om s={s} farge="#c2410c" />,
    },
    {
        navn: 'Khanda',
        tro: 'sikhismen',
        fra: 5,
        x: 1180,
        y: 680,
        glyf: (s) => <KhandaFarget s={s} />,
    },
];

function KhandaFarget({ s }: { s: number }) {
    return (
        <g>
            <KhandaSider s={s} farge="#1e3a8a" />
            <KhandaRing s={s} farge="#1e3a8a" />
            <KhandaSverd s={s} farge="#1e3a8a" />
        </g>
    );
}

function Religioner({ beat }: { beat: number }) {
    return (
        <>
            <Overskrift tekst="Religionenes tegn" />
            {KORT.map((k) => {
                const aktiv = k.fra === beat;
                return (
                    <Vis key={k.navn} nar={beat >= k.fra}>
                        <motion.g
                            animate={{ opacity: aktiv ? 1 : 0.72 }}
                            transition={{ duration: 0.4 }}
                        >
                            <rect
                                x={k.x - 170}
                                y={k.y - 150}
                                width={340}
                                height={300}
                                rx={30}
                                fill="#ffffff"
                                stroke={aktiv ? '#f59e0b' : '#cbd5e1'}
                                strokeWidth={aktiv ? 7 : 3}
                            />
                            <g transform={`translate(${k.x} ${k.y - 38})`}>{k.glyf(150)}</g>
                            <text
                                x={k.x}
                                y={k.y + 88}
                                textAnchor="middle"
                                fontSize={34}
                                fontWeight={800}
                                fill="#0f172a"
                            >
                                {k.navn}
                            </text>
                            <text
                                x={k.x}
                                y={k.y + 128}
                                textAnchor="middle"
                                fontSize={28}
                                fontWeight={600}
                                fill="#475569"
                            >
                                {k.tro}
                            </text>
                        </motion.g>
                    </Vis>
                );
            })}
        </>
    );
}

/* ---------- Om og khanda ---------- */

const DELER = ['Sverd med egg på begge sider', 'Ring av jern', 'To sverd, ett på hver side'];

function OmOgKhanda({ beat }: { beat: number }) {
    const omX = beat >= 2 ? 420 : 800;
    const tittel =
        beat <= 1
            ? 'Om: en hellig lyd'
            : beat <= 4
              ? 'Khanda: tre deler'
              : 'En hel verden av mening i ett bilde';
    return (
        <>
            <Overskrift tekst={tittel} lys />
            <motion.g
                initial={false}
                animate={{ x: omX - 800 }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
            >
                {[150, 205, 260].map((r, i) => (
                    <motion.circle
                        key={r}
                        cx={800}
                        cy={400}
                        r={r}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={4}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: beat <= 1 ? 0.5 - i * 0.13 : 0.12 }}
                        transition={{ delay: 0.3 + i * 0.35, duration: 0.8 }}
                    />
                ))}
                <g transform="translate(800 400)">
                    <Om s={250} farge="#fbbf24" />
                </g>
                <text
                    x={800}
                    y={730}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={700}
                    fill="#f8fafc"
                >
                    {beat >= 2 ? 'Om: hinduismen' : 'En hellig lyd i hinduismen'}
                </text>
                <Vis nar={beat === 1}>
                    <text
                        x={800}
                        y={800}
                        textAnchor="middle"
                        fontSize={36}
                        fontWeight={600}
                        fill="#fcd34d"
                    >
                        Kan uttrykke brahman: urgrunnen i universet
                    </text>
                </Vis>
            </motion.g>
            <Vis nar={beat >= 2}>
                <g transform="translate(1150 380)">
                    <Khanda s={380} deler={Math.min(beat - 1, 3)} />
                </g>
                <text
                    x={1150}
                    y={730}
                    textAnchor="middle"
                    fontSize={40}
                    fontWeight={700}
                    fill="#f8fafc"
                >
                    Khanda: sikhismen
                </text>
            </Vis>
            {DELER.map((d, i) => (
                <Vis key={d} nar={beat >= 2 + i && beat <= 4}>
                    <g>
                        <circle cx={1180 - 260} cy={i * 52 + 776} r={20} fill="#f59e0b" />
                        <text
                            x={1180 - 260}
                            y={i * 52 + 786}
                            textAnchor="middle"
                            fontSize={26}
                            fontWeight={800}
                            fill="#0f172a"
                        >
                            {i + 1}
                        </text>
                        <text
                            x={1180 - 226}
                            y={i * 52 + 788}
                            fontSize={32}
                            fontWeight={600}
                            fill={beat === 2 + i ? '#fcd34d' : '#cbd5e1'}
                        >
                            {d}
                        </text>
                    </g>
                </Vis>
            ))}
        </>
    );
}

/* ---------- Samme tegn ---------- */

function Figur({ x, farge }: { x: number; farge: string }) {
    return (
        <g>
            <circle cx={x} cy={330} r={62} fill={farge} />
            <path
                d={`M ${x - 130} 640 C ${x - 130} 470 ${x - 90} 420 ${x} 420 C ${x + 90} 420 ${x + 130} 470 ${x + 130} 640 Z`}
                fill={farge}
            />
        </g>
    );
}

function Samme({ beat }: { beat: number }) {
    const tittel =
        beat === 0 ? 'Samme tegn' : beat === 3 ? 'Klærne sier ikke alt' : 'Samme tegn, ulik mening';
    return (
        <>
            <Overskrift tekst={tittel} />
            <motion.g animate={{ opacity: beat === 0 ? 1 : 0.9 }}>
                <g transform="translate(800 430)">
                    <Kors s={beat === 0 ? 300 : 200} farge="#92400e" />
                </g>
            </motion.g>
            <Vis nar={beat >= 1}>
                <Figur x={330} farge="#64748b" />
                <circle cx={330} cy={520} r={58} fill="#fde047" opacity={0.45} />
                <g transform="translate(330 520)">
                    <Kors s={80} farge="#fef3c7" />
                </g>
                <rect
                    x={100}
                    y={690}
                    width={460}
                    height={130}
                    rx={24}
                    fill="#ffffff"
                    stroke="#f59e0b"
                    strokeWidth={4}
                />
                <text
                    x={330}
                    y={742}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    For én:
                </text>
                <text
                    x={330}
                    y={790}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={600}
                    fill="#334155"
                >
                    et hellig tegn på tro
                </text>
            </Vis>
            <Vis nar={beat >= 2}>
                <Figur x={1270} farge="#94a3b8" />
                <path
                    d="M 1222 432 L 1270 512 L 1318 432"
                    stroke="#e5e7eb"
                    strokeWidth={4}
                    fill="none"
                />
                <g transform="translate(1270 530)">
                    <Kors s={50} farge="#e5e7eb" />
                </g>
                {[
                    [1312, 500],
                    [1236, 560],
                    [1306, 572],
                ].map(([x, y]) => (
                    <path
                        key={`${x}${y}`}
                        d={`M ${x} ${y - 12} L ${x + 3} ${y - 3} L ${x + 12} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 12} L ${x - 3} ${y + 3} L ${x - 12} ${y} L ${x - 3} ${y - 3} Z`}
                        fill="#ffffff"
                    />
                ))}
                <rect
                    x={1040}
                    y={690}
                    width={460}
                    height={130}
                    rx={24}
                    fill="#ffffff"
                    stroke="#cbd5e1"
                    strokeWidth={4}
                />
                <text
                    x={1270}
                    y={742}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={800}
                    fill="#0f172a"
                >
                    For en annen:
                </text>
                <text
                    x={1270}
                    y={790}
                    textAnchor="middle"
                    fontSize={32}
                    fontWeight={600}
                    fill="#334155"
                >
                    bare et fint smykke
                </text>
            </Vis>
            <Vis nar={beat >= 3}>
                {[330, 1270].map((x) => (
                    <g key={x}>
                        <circle cx={x + 95} cy={240} r={42} fill="#f59e0b" />
                        <text
                            x={x + 95}
                            y={258}
                            textAnchor="middle"
                            fontSize={52}
                            fontWeight={900}
                            fill="#ffffff"
                        >
                            ?
                        </text>
                    </g>
                ))}
                <text
                    x={800}
                    y={720}
                    textAnchor="middle"
                    fontSize={34}
                    fontWeight={700}
                    fill="#0f172a"
                >
                    Hva tror de?
                </text>
                <text
                    x={800}
                    y={766}
                    textAnchor="middle"
                    fontSize={30}
                    fontWeight={600}
                    fill="#475569"
                >
                    Spør.
                </text>
            </Vis>
        </>
    );
}

export function SymbolbussTegn({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'hverdag';
    const mork = modus === 'khanda';
    return (
        <div className="absolute inset-0" style={{ background: mork ? '#0f172a' : '#f1f5f9' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 h-full w-full"
            >
                {modus === 'hverdag' && <Hverdag beat={beat} />}
                {modus === 'religioner' && <Religioner beat={beat} />}
                {modus === 'khanda' && <OmOgKhanda beat={beat} />}
                {modus === 'samme' && <Samme beat={beat} />}
            </svg>
        </div>
    );
}
