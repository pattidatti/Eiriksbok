import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';
import { B, H, BLEKK, BLAA, GULL, LILLA, ROD, GRONN } from './felles2d';

/**
 * Hodet. «inntrykk»: sterke inntrykk mot bleke idéer, den blinde som ikke har idéen rød, og ord
 * uten inntrykk bak. «selvet»: Hume ser inn i seg selv, finner en strøm av inntrykk og intet fast
 * jeg, bare en bunt. «tosider»: Descartes og Hume, rad for rad.
 */

type Modus = 'inntrykk' | 'selvet' | 'tosider';

export function HumeSinnet({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'inntrykk';
    if (modus === 'tosider') return <ToSider beat={beat} />;
    return (
        <div className="absolute inset-0" style={{ background: '#f6f1e7' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                {modus === 'inntrykk' ? <Inntrykk beat={beat} /> : <Selvet beat={beat} />}
            </svg>
        </div>
    );
}

function Inn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
    return (
        <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay, duration: 0.6 }}
        >
            {children}
        </motion.g>
    );
}

function Tekst({
    x,
    y,
    children,
    size = 38,
    farge = BLEKK,
    vekt = 800,
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: React.ReactNode;
    size?: number;
    farge?: string;
    vekt?: number;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text x={x} y={y} textAnchor={anker} fontSize={size} fontWeight={vekt} fill={farge}>
            {children}
        </text>
    );
}

/** Et eple. Sterkt (inntrykk) eller blekt (idé). */
function Eple({ x, y, s = 1, blek = false }: { x: number; y: number; s?: number; blek?: boolean }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`} opacity={blek ? 0.3 : 1}>
            <path
                d="M0 -40 C 40 -75 95 -40 85 10 C 78 60 40 85 0 70 C -40 85 -78 60 -85 10 C -95 -40 -40 -75 0 -40 Z"
                fill={blek ? '#94a3b8' : '#dc2626'}
            />
            <path
                d="M0 -40 C 2 -60 8 -72 16 -80"
                stroke="#78350f"
                strokeWidth={7}
                fill="none"
                strokeLinecap="round"
            />
            <ellipse
                cx={30}
                cy={-66}
                rx={22}
                ry={10}
                fill={blek ? '#cbd5e1' : '#16a34a'}
                transform="rotate(-25 30 -66)"
            />
            {!blek && <ellipse cx={-38} cy={-10} rx={12} ry={22} fill="#ffffff" opacity={0.35} />}
        </g>
    );
}

/** Hodet sett fra siden, som en tankeboble-ramme. */
function Hode({
    x,
    y,
    s = 1,
    farge = '#e2e8f0',
}: {
    x: number;
    y: number;
    s?: number;
    farge?: string;
}) {
    return (
        <path
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M -150 120 C -170 40 -190 -40 -150 -110 C -100 -190 60 -200 130 -130 C 180 -80 175 -10 160 30 C 175 50 190 70 175 85 C 160 95 150 100 150 120 C 150 150 120 160 80 155 L 70 210 L -110 210 C -110 180 -130 150 -150 120 Z"
            fill={farge}
            stroke="#64748b"
            strokeWidth={6}
        />
    );
}

function Inntrykk({ beat }: { beat: number }) {
    return (
        <>
            {/* Beat 0: sansene inn i hodet */}
            {beat === 0 && (
                <Inn>
                    <Hode x={800} y={460} s={1.4} />
                    <Tekst x={800} y={130} size={46}>
                        All kunnskap starter i sansene
                    </Tekst>
                    {[
                        ['Se', 330, 330],
                        ['Høre', 300, 520],
                        ['Kjenne', 330, 710],
                    ].map(([t, x, y], i) => (
                        <motion.g
                            key={t as string}
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 + i * 0.4 }}
                        >
                            <rect
                                x={(x as number) - 110}
                                y={(y as number) - 45}
                                width={220}
                                height={80}
                                rx={20}
                                fill="#ffffff"
                                stroke={BLAA}
                                strokeWidth={5}
                            />
                            <Tekst x={x as number} y={(y as number) + 10}>
                                {t}
                            </Tekst>
                            <line
                                x1={(x as number) + 120}
                                y1={y as number}
                                x2={580}
                                y2={480}
                                stroke={BLAA}
                                strokeWidth={5}
                                strokeDasharray="12 10"
                            />
                        </motion.g>
                    ))}
                    <Tekst x={800} y={490} size={40} farge="#334155">
                        To deler
                    </Tekst>
                </Inn>
            )}

            {/* Beat 1-3: inntrykk mot idé */}
            {beat >= 1 && beat <= 3 && (
                <>
                    <rect
                        x={90}
                        y={120}
                        width={660}
                        height={640}
                        rx={36}
                        fill="#ffffff"
                        stroke={ROD}
                        strokeWidth={7}
                    />
                    <Tekst x={420} y={200} size={52} vekt={900} farge={ROD}>
                        Inntrykk
                    </Tekst>
                    <Tekst x={420} y={252} size={36} vekt={700} farge="#475569">
                        Sterkt og levende, akkurat nå
                    </Tekst>
                    <Eple x={420} y={430} s={1.5} />
                    <Inn delay={0.4}>
                        <Tekst x={250} y={680} size={36}>
                            Rød farge
                        </Tekst>
                    </Inn>
                    <Inn delay={0.8}>
                        <Tekst x={420} y={720} size={36}>
                            Et stikk
                        </Tekst>
                    </Inn>
                    <Inn delay={1.2}>
                        <Tekst x={590} y={680} size={36}>
                            Et måltid
                        </Tekst>
                    </Inn>
                </>
            )}
            {beat >= 2 && beat <= 3 && (
                <Inn>
                    <rect
                        x={850}
                        y={120}
                        width={660}
                        height={640}
                        rx={36}
                        fill="#f8fafc"
                        stroke="#94a3b8"
                        strokeWidth={7}
                        strokeDasharray="20 12"
                    />
                    <Tekst x={1180} y={200} size={52} vekt={900} farge="#64748b">
                        Idé
                    </Tekst>
                    <Tekst x={1180} y={252} size={36} vekt={700} farge="#475569">
                        Blek kopi i minnet, etterpå
                    </Tekst>
                    <Eple x={1180} y={430} s={1.5} blek />
                    <line x1={760} y1={430} x2={830} y2={430} stroke={BLEKK} strokeWidth={8} />
                    <path d="M 830 412 L 852 430 L 830 448 Z" fill={BLEKK} />
                    <Tekst x={1180} y={690} size={34} farge="#475569">
                        Kopien kommer etter inntrykket
                    </Tekst>
                </Inn>
            )}
            {beat === 3 && (
                <motion.g
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <rect
                        x={330}
                        y={790}
                        width={940}
                        height={90}
                        rx={24}
                        fill="#fff1f2"
                        stroke={ROD}
                        strokeWidth={5}
                    />
                    <Tekst x={800} y={848} size={34} vekt={800}>
                        Blind: ingen inntrykk av rødt, derfor ingen idé om rødt
                    </Tekst>
                </motion.g>
            )}

            {/* Beat 4: ord uten inntrykk */}
            {beat >= 4 && (
                <>
                    <Tekst x={800} y={150} size={46}>
                        Hvilket inntrykk kommer ordet fra?
                    </Tekst>
                    {['Gud', 'Sjel', 'Selv'].map((ord, i) => {
                        const x = 330 + i * 470;
                        return (
                            <motion.g
                                key={ord}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 + i * 0.4 }}
                            >
                                <rect
                                    x={x - 170}
                                    y={250}
                                    width={340}
                                    height={130}
                                    rx={24}
                                    fill="#ffffff"
                                    stroke={LILLA}
                                    strokeWidth={6}
                                />
                                <Tekst x={x} y={335} size={56} vekt={900} farge={LILLA}>
                                    {ord}
                                </Tekst>
                                <line
                                    x1={x}
                                    y1={390}
                                    x2={x}
                                    y2={520}
                                    stroke="#94a3b8"
                                    strokeWidth={6}
                                    strokeDasharray="12 10"
                                />
                                <rect
                                    x={x - 130}
                                    y={530}
                                    width={260}
                                    height={150}
                                    rx={24}
                                    fill="#f1f5f9"
                                    stroke="#94a3b8"
                                    strokeWidth={5}
                                    strokeDasharray="14 10"
                                />
                                <Tekst x={x} y={625} size={64} vekt={900} farge="#94a3b8">
                                    ?
                                </Tekst>
                            </motion.g>
                        );
                    })}
                    <Inn delay={1.6}>
                        <Tekst x={800} y={790} size={38} farge={ROD}>
                            Hume: Uten et inntrykk bak blir ordet tomt
                        </Tekst>
                    </Inn>
                </>
            )}
        </>
    );
}

const STROM = [
    { ord: 'Kulde', farge: '#0284c7', x: 430, y: 330 },
    { ord: 'Varme', farge: '#ea580c', x: 640, y: 560 },
    { ord: 'Sult', farge: '#a16207', x: 960, y: 330 },
    { ord: 'Glede', farge: '#16a34a', x: 1170, y: 560 },
];

function Selvet({ beat }: { beat: number }) {
    const bunt = beat >= 3;
    return (
        <>
            <motion.g animate={{ opacity: beat >= 1 ? 0.35 : 1 }} transition={{ duration: 0.8 }}>
                <Hode x={800} y={470} s={1.9} farge="#e7e5e4" />
            </motion.g>
            {beat === 0 && (
                <Inn delay={0.3}>
                    <circle
                        cx={1060}
                        cy={360}
                        r={80}
                        fill="#ffffff"
                        fillOpacity={0.6}
                        stroke={BLEKK}
                        strokeWidth={12}
                    />
                    <line
                        x1={1115}
                        y1={418}
                        x2={1210}
                        y2={520}
                        stroke={BLEKK}
                        strokeWidth={22}
                        strokeLinecap="round"
                    />
                    <Tekst x={800} y={120} size={46}>
                        Hvor er jeget mitt?
                    </Tekst>
                </Inn>
            )}

            {beat >= 1 && (
                <>
                    {/* Strømmen: inntrykkene ligger etter hverandre, så samles de i en bunt */}
                    {beat < 3 && (
                        <motion.path
                            d="M 250 440 C 400 250 560 640 800 440 S 1150 250 1350 440"
                            fill="none"
                            stroke="#cbd5e1"
                            strokeWidth={26}
                            strokeLinecap="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.2 }}
                        />
                    )}
                    {STROM.map((s, i) => {
                        const bx = 800 + (i % 2 === 0 ? -125 : 125);
                        const by = 430 + (i < 2 ? -78 : 78);
                        return (
                            <motion.g
                                key={s.ord}
                                initial={{ opacity: 0, x: s.x, y: s.y }}
                                animate={{ opacity: 1, x: bunt ? bx : s.x, y: bunt ? by : s.y }}
                                transition={{
                                    delay: bunt ? i * 0.15 : 0.3 + i * 0.35,
                                    duration: 0.9,
                                }}
                            >
                                <ellipse
                                    cx={0}
                                    cy={0}
                                    rx={115}
                                    ry={58}
                                    fill="#ffffff"
                                    stroke={s.farge}
                                    strokeWidth={7}
                                />
                                <text
                                    x={0}
                                    y={13}
                                    textAnchor="middle"
                                    fontSize={38}
                                    fontWeight={900}
                                    fill={s.farge}
                                >
                                    {s.ord}
                                </text>
                            </motion.g>
                        );
                    })}
                    {beat < 3 && (
                        <Tekst x={800} y={120} size={44}>
                            En strøm av skiftende inntrykk
                        </Tekst>
                    )}
                </>
            )}

            {beat === 2 && (
                <Inn delay={0.3}>
                    <rect
                        x={560}
                        y={700}
                        width={480}
                        height={110}
                        rx={26}
                        fill="#ffffff"
                        stroke={ROD}
                        strokeWidth={6}
                        strokeDasharray="16 10"
                    />
                    <Tekst x={800} y={770} size={40} farge={ROD}>
                        Et fast jeg? Ikke funnet
                    </Tekst>
                </Inn>
            )}

            {bunt && (
                <>
                    <motion.ellipse
                        cx={800}
                        cy={430}
                        rx={330}
                        ry={175}
                        fill="none"
                        stroke={GULL}
                        strokeWidth={10}
                        strokeDasharray="4 14"
                        strokeLinecap="round"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9, duration: 0.6 }}
                    />
                    <Inn delay={1.2}>
                        <Tekst x={800} y={120} size={46}>
                            Selvet: en bunt av inntrykk
                        </Tekst>
                        <Tekst x={800} y={720} size={36} farge="#475569">
                            Ingen kjerne i midten
                        </Tekst>
                    </Inn>
                </>
            )}
        </>
    );
}

const RADER = [
    { tema: 'Årsak og virkning', d: 'Logisk nødvendighet', h: 'Vane i hodet vårt' },
    { tema: 'Jeget', d: 'En tenkende ting', h: 'En bunt av skiftende inntrykk' },
    { tema: 'Gud', d: 'Kan bevises med logikk', h: 'Kan ikke erfares, så vi vet ikke' },
];

/** Descartes og Hume side om side. Rad n kommer på beat n+1. */
function ToSider({ beat }: { beat: number }) {
    return (
        <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-[4%]"
            style={{ background: '#f6f1e7' }}
        >
            <div className="grid w-full gap-4" style={{ gridTemplateColumns: '1fr 1.25fr 1.25fr' }}>
                <div />
                <Kolonnetopp
                    navn="Descartes"
                    undertekst="Rasjonalist: stoler mest på tenkningen"
                    farge={BLAA}
                />
                <Kolonnetopp
                    navn="Hume"
                    undertekst="Empirist: kunnskap starter i sansene"
                    farge={GRONN}
                />
            </div>
            <AnimatePresence>
                {RADER.map((r, i) =>
                    beat >= i + 1 ? (
                        <motion.div
                            key={r.tema}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: beat === i + 1 ? 1 : 0.75, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="grid w-full gap-4"
                            style={{ gridTemplateColumns: '1fr 1.25fr 1.25fr' }}
                        >
                            <div className="flex items-center justify-end pr-2 font-black text-slate-900 text-3xl text-right">
                                {r.tema}
                            </div>
                            <Celle tekst={r.d} farge={BLAA} />
                            <Celle tekst={r.h} farge={GRONN} />
                        </motion.div>
                    ) : null
                )}
            </AnimatePresence>
        </div>
    );
}

function Kolonnetopp({
    navn,
    undertekst,
    farge,
}: {
    navn: string;
    undertekst: string;
    farge: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl px-5 py-3 text-white shadow-xl"
            style={{ background: farge }}
        >
            <div className="font-black text-4xl">{navn}</div>
            <div className="font-bold text-xl opacity-90">{undertekst}</div>
        </motion.div>
    );
}

function Celle({ tekst, farge }: { tekst: string; farge: string }) {
    return (
        <div
            className="rounded-2xl px-5 py-4 bg-white shadow-lg font-bold text-slate-900 text-2xl border-l-[10px]"
            style={{ borderColor: farge }}
        >
            {tekst}
        </div>
    );
}
