import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { VisualProps } from '../../types';
import { Brikke } from './felles';
import { FARGE } from './farger';

/**
 * Bourdieus tre typer kapital som 2D. Tre moduser:
 * - tre: tre krukker som fylles, én per type (penger, kultur, kontakter).
 * - bytte: kapital byttes om. Kontakter gir en jobb, jobben gir kunnskap og penger.
 * - skjult: et hus der forskjellene sitter bak vinduene, og viser seg i karakterene.
 */

type Modus = 'tre' | 'bytte' | 'skjult';

const B = 1600;
const H = 900;

function Vis({
    synlig,
    children,
    forsinkelse = 0,
}: {
    synlig: boolean;
    children: ReactNode;
    forsinkelse?: number;
}) {
    if (!synlig) return null;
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

function Tekst({
    x,
    y,
    tekst,
    storrelse = 40,
    farge = FARGE.blekk,
    vekt = 800,
    kant = true,
}: {
    x: number;
    y: number;
    tekst: string;
    storrelse?: number;
    farge?: string;
    vekt?: number;
    kant?: boolean;
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor="middle"
            fontSize={storrelse}
            fontWeight={vekt}
            fill={farge}
            stroke={kant ? '#ffffff' : 'none'}
            strokeWidth={storrelse / 6}
            paintOrder="stroke"
        >
            {tekst}
        </text>
    );
}

/* ---------- små ikoner ---------- */

function Mynt({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <ellipse cx={0} cy={6} rx={34} ry={12} fill="#a16207" />
            <ellipse
                cx={0}
                cy={0}
                rx={34}
                ry={12}
                fill="#eab308"
                stroke="#a16207"
                strokeWidth={2}
            />
        </g>
    );
}

function Bok({ x, y, farge, s = 1 }: { x: number; y: number; farge: string; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <rect x={-14} y={-60} width={28} height={60} rx={3} fill={farge} />
            <rect x={-10} y={-50} width={20} height={4} fill="#ffffff" opacity={0.7} />
        </g>
    );
}

function Folk({ x, y, farge, s = 1 }: { x: number; y: number; farge: string; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <circle cx={0} cy={-52} r={14} fill="#f1c27d" />
            <path d="M -18 0 L -14 -34 Q 0 -42 14 -34 L 18 0 Z" fill={farge} />
        </g>
    );
}

/* ---------- tre: krukkene ---------- */

const KRUKKER = [
    { x: 400, navn: 'Økonomisk kapital', tekst: 'penger, lønn, hus', farge: FARGE.penger, fra: 2 },
    {
        x: 800,
        navn: 'Kulturell kapital',
        tekst: 'kunnskap, språk, smak',
        farge: FARGE.kultur,
        fra: 3,
    },
    {
        x: 1200,
        navn: 'Sosial kapital',
        tekst: 'folk du kan få hjelp av',
        farge: FARGE.kontakter,
        fra: 4,
    },
];

const BOKFARGER = ['#7c3aed', '#b91c1c', '#15803d', '#1d4ed8', '#a16207', '#0f766e'];

function Innhold({ i }: { i: number }) {
    const ut: ReactNode[] = [];
    if (i === 0) {
        for (let r = 0; r < 9; r++) {
            ut.push(<Mynt key={`a${r}`} x={-70} y={-30 - r * 24} />);
            ut.push(<Mynt key={`b${r}`} x={0} y={-30 - r * 24} />);
            if (r < 7) ut.push(<Mynt key={`c${r}`} x={70} y={-30 - r * 24} />);
        }
    } else if (i === 1) {
        for (let r = 0; r < 3; r++)
            for (let k = 0; k < 7; k++)
                ut.push(
                    <Bok
                        key={`${r}-${k}`}
                        x={-96 + k * 32}
                        y={-20 - r * 82}
                        farge={BOKFARGER[(r * 7 + k) % 6]}
                    />
                );
    } else {
        for (let r = 0; r < 3; r++)
            for (let k = 0; k < 5; k++)
                ut.push(
                    <Folk
                        key={`${r}-${k}`}
                        x={-90 + k * 45 + (r % 2) * 20}
                        y={-20 - r * 90}
                        farge={FARGE.kontakter}
                        s={0.95}
                    />
                );
    }
    return <>{ut}</>;
}

function Tre({ beat }: { beat: number }) {
    return (
        <>
            <Vis synlig={beat === 0}>
                <Tekst x={B / 2} y={430} tekst="KAPITAL" storrelse={170} vekt={900} />
                <Tekst
                    x={B / 2}
                    y={540}
                    tekst="Pierre Bourdieu, fransk sosiolog"
                    storrelse={44}
                    farge="#475569"
                    vekt={700}
                />
                <Tekst
                    x={B / 2}
                    y={620}
                    tekst="Klasse er mer enn hvor mye penger du har"
                    storrelse={40}
                    farge="#475569"
                    vekt={700}
                />
            </Vis>
            <Vis synlig={beat >= 1}>
                {KRUKKER.map((k, i) => {
                    const full = beat >= k.fra;
                    return (
                        <g key={i}>
                            <g>
                                <rect
                                    x={k.x - 150}
                                    y={240}
                                    width={300}
                                    height={440}
                                    rx={36}
                                    fill={full ? '#ffffff' : '#f8fafc'}
                                    stroke={full ? k.farge : '#cbd5e1'}
                                    strokeWidth={8}
                                />
                            </g>
                            {!full && (
                                <Tekst x={k.x} y={500} tekst="?" storrelse={120} farge="#cbd5e1" />
                            )}
                            {full && (
                                <motion.g
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <g transform={`translate(${k.x} 660)`}>
                                        <Innhold i={i} />
                                    </g>
                                </motion.g>
                            )}
                        </g>
                    );
                })}
                {KRUKKER.map((k, i) => (
                    <g key={`etikett-${i}`} opacity={beat >= k.fra ? 1 : 0.35}>
                        <Tekst
                            x={k.x}
                            y={750}
                            tekst={beat >= k.fra ? k.navn : `Type ${i + 1}`}
                            storrelse={40}
                            farge={beat >= k.fra ? k.farge : '#64748b'}
                        />
                        {beat >= k.fra && (
                            <Tekst
                                x={k.x}
                                y={805}
                                tekst={k.tekst}
                                storrelse={32}
                                farge="#334155"
                                vekt={600}
                            />
                        )}
                    </g>
                ))}
            </Vis>
        </>
    );
}

/* ---------- bytte: kontakter -> jobb -> kunnskap og penger ---------- */

const KONTAKT = { x: 300, y: 500 };
const JOBB = { x: 800, y: 500 };
const KULTUR = { x: 1290, y: 320 };
const PENGER = { x: 1290, y: 640 };

function Sirkel({
    x,
    y,
    navn,
    farge,
    lys,
    children,
}: {
    x: number;
    y: number;
    navn: string;
    farge: string;
    lys: boolean;
    children: ReactNode;
}) {
    return (
        <g>
            <circle
                cx={x}
                cy={y}
                r={130}
                fill={lys ? '#ffffff' : '#f1f5f9'}
                stroke={farge}
                strokeWidth={lys ? 12 : 6}
                opacity={lys ? 1 : 0.8}
            />
            <g transform={`translate(${x} ${y + 30})`}>{children}</g>
            <Tekst x={x} y={y + 175} tekst={navn} storrelse={36} farge={farge} />
        </g>
    );
}

function Pil({
    fra,
    til,
    farge,
    tykk = 10,
}: {
    fra: { x: number; y: number };
    til: { x: number; y: number };
    farge: string;
    tykk?: number;
}) {
    const dx = til.x - fra.x;
    const dy = til.y - fra.y;
    const l = Math.hypot(dx, dy);
    const ux = dx / l;
    const uy = dy / l;
    const a = { x: fra.x + ux * 150, y: fra.y + uy * 150 };
    const stopp = til === JOBB ? 215 : 160;
    const b = { x: til.x - ux * stopp, y: til.y - uy * stopp };
    const spiss = `${b.x + ux * 30},${b.y + uy * 30} ${b.x - uy * 20},${b.y + ux * 20} ${b.x + uy * 20},${b.y - ux * 20}`;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={farge}
                strokeWidth={tykk}
                strokeLinecap="round"
            />
            <polygon points={spiss} fill={farge} />
        </motion.g>
    );
}

function Bytte({ beat }: { beat: number }) {
    return (
        <>
            {beat === 0 && (
                <g opacity={0.6}>
                    <line
                        x1={KONTAKT.x + 130}
                        y1={KONTAKT.y - 40}
                        x2={KULTUR.x - 130}
                        y2={KULTUR.y + 20}
                        stroke="#94a3b8"
                        strokeWidth={6}
                        strokeDasharray="18 14"
                    />
                    <line
                        x1={KONTAKT.x + 130}
                        y1={KONTAKT.y + 40}
                        x2={PENGER.x - 130}
                        y2={PENGER.y - 20}
                        stroke="#94a3b8"
                        strokeWidth={6}
                        strokeDasharray="18 14"
                    />
                    <line
                        x1={KULTUR.x}
                        y1={KULTUR.y + 135}
                        x2={PENGER.x}
                        y2={PENGER.y - 135}
                        stroke="#94a3b8"
                        strokeWidth={6}
                        strokeDasharray="18 14"
                    />
                </g>
            )}
            <Sirkel
                x={KONTAKT.x}
                y={KONTAKT.y}
                navn="Kontakter"
                farge={FARGE.kontakter}
                lys={beat >= 1}
            >
                <Folk x={-50} y={10} farge={FARGE.kontakter} />
                <Folk
                    x={0}
                    y={0}
                    farge={beat >= 2 ? '#0f172a' : FARGE.kontakter}
                    s={beat >= 2 ? 1.3 : 1}
                />
                <Folk x={50} y={10} farge={FARGE.kontakter} />
            </Sirkel>
            <Sirkel x={KULTUR.x} y={KULTUR.y} navn="Kunnskap" farge={FARGE.kultur} lys={beat >= 3}>
                <Bok x={-40} y={10} farge="#7c3aed" />
                <Bok x={-8} y={10} farge="#b91c1c" />
                <Bok x={24} y={10} farge="#15803d" />
                <Bok x={56} y={10} farge="#1d4ed8" s={0.9} />
            </Sirkel>
            <Sirkel x={PENGER.x} y={PENGER.y} navn="Penger" farge={FARGE.penger} lys={beat >= 1}>
                <Mynt x={0} y={0} />
                <Mynt x={0} y={-24} />
                <Mynt x={0} y={-48} />
            </Sirkel>
            <Vis synlig={beat >= 2}>
                <Tekst
                    x={KONTAKT.x}
                    y={KONTAKT.y - 160}
                    tekst="Onkelen din"
                    storrelse={38}
                    farge="#0f172a"
                />
            </Vis>
            {beat >= 1 && (
                <>
                    <Pil fra={KONTAKT} til={JOBB} farge={FARGE.kontakter} />
                    <Pil fra={JOBB} til={PENGER} farge={FARGE.penger} />
                    <motion.g
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                    >
                        <g>
                            <rect
                                x={JOBB.x - 170}
                                y={JOBB.y - 70}
                                width={340}
                                height={140}
                                rx={24}
                                fill="#0f172a"
                            />
                            <Tekst
                                x={JOBB.x}
                                y={beat >= 2 ? JOBB.y - 6 : JOBB.y + 14}
                                tekst={beat >= 2 ? 'Sommerjobb' : 'En jobb'}
                                storrelse={44}
                                farge="#ffffff"
                                vekt={900}
                                kant={false}
                            />
                        </g>
                        {beat >= 2 && (
                            <text
                                x={JOBB.x}
                                y={JOBB.y + 42}
                                textAnchor="middle"
                                fontSize={30}
                                fontWeight={600}
                                fill="#e2e8f0"
                            >
                                i et firma
                            </text>
                        )}
                    </motion.g>
                </>
            )}
            {beat >= 3 && (
                <>
                    <Pil fra={JOBB} til={KULTUR} farge={FARGE.kultur} />
                    <Tekst
                        x={1000}
                        y={380}
                        tekst="du lærer mye"
                        storrelse={34}
                        farge={FARGE.kultur}
                    />
                </>
            )}
        </>
    );
}

/* ---------- skjult: forskjellene bak vinduene ---------- */

const VINDU = [
    { x: 220, navn: 'Bøker i hylla' },
    { x: 600, navn: 'Hjelp med leksene' },
    { x: 980, navn: 'Hvem familien kjenner' },
];

function Vindu({ x, i, apent }: { x: number; i: number; apent: boolean }) {
    return (
        <g>
            <rect
                x={x - 100}
                y={380}
                width={200}
                height={220}
                fill={apent ? '#fff7ed' : '#7c4a2a'}
                stroke="#ffffff"
                strokeWidth={10}
            />
            {!apent && (
                <>
                    <line x1={x} y1={380} x2={x} y2={600} stroke="#5b3720" strokeWidth={6} />
                    <line
                        x1={x - 100}
                        y1={490}
                        x2={x + 100}
                        y2={490}
                        stroke="#5b3720"
                        strokeWidth={6}
                    />
                </>
            )}
            {apent && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: i * 0.4 }}
                >
                    {i === 0 &&
                        [0, 1].map((r) =>
                            Array.from({ length: 6 }, (_, k) => (
                                <Bok
                                    key={`${r}-${k}`}
                                    x={x - 75 + k * 30}
                                    y={480 + r * 95}
                                    farge={BOKFARGER[(r + k) % 6]}
                                    s={0.9}
                                />
                            ))
                        )}
                    {i === 1 && (
                        <>
                            <rect x={x - 80} y={540} width={160} height={14} fill="#a0703f" />
                            <Folk x={x - 40} y={540} farge="#7c3aed" s={1.2} />
                            <Folk x={x + 40} y={540} farge={FARGE.maja} />
                            <rect x={x - 10} y={526} width={50} height={12} fill="#2563eb" />
                        </>
                    )}
                    {i === 2 && (
                        <>
                            {[-60, 0, 60].map((dx) => (
                                <Folk
                                    key={`o${dx}`}
                                    x={x + dx}
                                    y={490}
                                    farge={FARGE.kontakter}
                                    s={0.8}
                                />
                            ))}
                            {[-30, 30].map((dx) => (
                                <Folk
                                    key={`n${dx}`}
                                    x={x + dx}
                                    y={580}
                                    farge={FARGE.kontakter}
                                    s={0.8}
                                />
                            ))}
                        </>
                    )}
                </motion.g>
            )}
        </g>
    );
}

function Skjult({ beat }: { beat: number }) {
    if (beat === 0) {
        return (
            <>
                {/* Gammel fabrikk, dempet */}
                <g opacity={0.45}>
                    <rect x={200} y={420} width={420} height={260} fill="#78716c" />
                    <polygon
                        points="200,420 270,360 340,420 410,360 480,420 550,360 620,420"
                        fill="#78716c"
                    />
                    <rect x={520} y={220} width={50} height={160} fill="#57534e" />
                </g>
                <Tekst
                    x={410}
                    y={760}
                    tekst="Ikke bare fabrikkenes tid"
                    storrelse={40}
                    farge="#57534e"
                />
                <g>
                    <rect x={800} y={330} width={660} height={260} rx={28} fill="#0f172a" />
                    <text
                        x={1130}
                        y={430}
                        textAnchor="middle"
                        fontSize={50}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        Ulikheten øker
                    </text>
                    <text
                        x={1130}
                        y={500}
                        textAnchor="middle"
                        fontSize={50}
                        fontWeight={900}
                        fill="#ffffff"
                    >
                        i mange land
                    </text>
                    <text
                        x={1130}
                        y={560}
                        textAnchor="middle"
                        fontSize={28}
                        fontWeight={600}
                        fill="#cbd5e1"
                    >
                        Store norske leksikon
                    </text>
                </g>
            </>
        );
    }
    return (
        <>
            {/* Huset sett utenfra */}
            <polygon points="60,300 600,140 1140,300" fill="#9a3412" />
            <rect x={60} y={300} width={1080} height={420} fill="#fde68a" />
            <rect x={60} y={720} width={1080} height={20} fill="#a8a29e" />
            {VINDU.map((w, i) => (
                <Vindu key={i} x={w.x} i={i} apent={beat >= 2} />
            ))}
            {beat === 1 && <Tekst x={600} y={810} tekst="Vanskelig å se utenfra" storrelse={44} />}
            {beat >= 2 &&
                VINDU.map((w, i) => (
                    <Tekst key={i} x={w.x} y={800} tekst={w.navn} storrelse={32} farge="#334155" />
                ))}
            {beat >= 3 && (
                <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.7 }}
                >
                    <line
                        x1={1160}
                        y1={500}
                        x2={1210}
                        y2={500}
                        stroke="#0f172a"
                        strokeWidth={10}
                        strokeLinecap="round"
                    />
                    <polygon points="1240,500 1205,478 1205,522" fill="#0f172a" />
                    <g>
                        <rect
                            x={1250}
                            y={330}
                            width={300}
                            height={360}
                            rx={20}
                            fill="#ffffff"
                            stroke="#0f172a"
                            strokeWidth={6}
                        />
                        <text
                            x={1400}
                            y={400}
                            textAnchor="middle"
                            fontSize={38}
                            fontWeight={900}
                            fill="#0f172a"
                        >
                            Karakterer
                        </text>
                    </g>
                    {[0, 1, 2, 3].map((r) => (
                        <rect
                            key={r}
                            x={1290}
                            y={440 + r * 55}
                            width={220}
                            height={20}
                            rx={10}
                            fill="#cbd5e1"
                        />
                    ))}
                </motion.g>
            )}
        </>
    );
}

const BRIKKER: Record<Modus, (string | null)[]> = {
    tre: [
        null,
        'Ressurser som gir deg en fordel',
        'Nr. 1: penger og ting du eier',
        'Nr. 2: kunnskap, språk og smak',
        'Nr. 3: nettverket ditt',
    ],
    bytte: [
        'Kapital kan byttes om',
        'Kontakter gir en jobb, jobben gir penger',
        'Onkelen skaffer deg sommerjobb',
        'Kontakter blir kunnskap og penger',
    ],
    skjult: [
        null,
        'Forskjeller du ikke ser utenfra',
        'Tre ting bak vinduene',
        'Men de viser seg i karakterene',
    ],
};

export function KlasseKapital({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus: Modus = props.modus ?? 'tre';
    const liste = BRIKKER[modus];
    const brikke = liste[Math.min(beat, liste.length - 1)];
    return (
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-amber-50">
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 w-full h-full"
            >
                {modus === 'tre' && <Tre beat={beat} />}
                {modus === 'bytte' && <Bytte beat={beat} />}
                {modus === 'skjult' && <Skjult beat={beat} />}
            </svg>
            <AnimatePresence mode="wait">
                {brikke && <Brikke key={`${modus}-${beat}`} tekst={brikke} />}
            </AnimatePresence>
        </div>
    );
}
