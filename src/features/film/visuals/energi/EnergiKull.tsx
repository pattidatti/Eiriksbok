import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Car, Factory, Flame, Home, Plane } from 'lucide-react';
import type { VisualProps } from '../../types';

/**
 * Kullet i 2D (flate 1600x900). Tre moduser:
 * «dannelse»: et snitt i bakken, fra sumpen med planter til torv, sand og leire, og kull.
 * «batteri»: kull som et gammelt batteri som sola ladet opp, og som vi tømmer på minutter.
 * «co2»: prisen: andelen fossilt i 2021, CO₂ som holder på varmen, og at kull forurenser mest.
 */

type Modus = 'dannelse' | 'batteri' | 'co2';

const B = 1600;
const H = 900;

function Tekst({
    x,
    y,
    children,
    str = 40,
    farge = '#0f172a',
    anker = 'middle',
}: {
    x: number;
    y: number;
    children: ReactNode;
    str?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
}) {
    return (
        <text
            x={x}
            y={y}
            textAnchor={anker}
            fontSize={str}
            fontWeight={800}
            fill={farge}
            stroke="#ffffff"
            strokeWidth={str / 5}
            paintOrder="stroke"
        >
            {children}
        </text>
    );
}

/** Et kort med tekst, bredden regnet ut fra teksten. */
function Merke({
    x,
    y,
    tekst,
    str = 38,
    bakgrunn = '#ffffff',
    farge = '#0f172a',
}: {
    x: number;
    y: number;
    tekst: string;
    str?: number;
    bakgrunn?: string;
    farge?: string;
}) {
    const b = tekst.length * str * 0.62 + 44;
    const h = str + 26;
    return (
        <g>
            <rect
                x={x - b / 2}
                y={y - h / 2}
                width={b}
                height={h}
                rx={16}
                fill={bakgrunn}
                opacity={0.96}
            />
            <text
                x={x}
                y={y + str * 0.35}
                textAnchor="middle"
                fontSize={str}
                fontWeight={800}
                fill={farge}
            >
                {tekst}
            </text>
        </g>
    );
}

function Inn({ children, k }: { children: ReactNode; k: string }) {
    return (
        <motion.g
            key={k}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
        >
            {children}
        </motion.g>
    );
}

/** En bregne: en stilk med blader. */
function Bregne({
    x,
    y,
    h,
    farge = '#3f8f3a',
}: {
    x: number;
    y: number;
    h: number;
    farge?: string;
}) {
    const blader = [0.25, 0.42, 0.58, 0.74, 0.88];
    return (
        <g>
            <path
                d={`M ${x} ${y} Q ${x + 10} ${y - h / 2} ${x - 6} ${y - h}`}
                stroke={farge}
                strokeWidth={8}
                fill="none"
            />
            {blader.map((f, i) => (
                <g key={i}>
                    <path
                        d={`M ${x + 3} ${y - h * f} q ${-50 * (1 - f) - 20} ${-20} ${-70 * (1 - f) - 30} ${-6}`}
                        stroke={farge}
                        strokeWidth={7}
                        fill="none"
                    />
                    <path
                        d={`M ${x + 3} ${y - h * f} q ${50 * (1 - f) + 20} ${-20} ${70 * (1 - f) + 30} ${-6}`}
                        stroke={farge}
                        strokeWidth={7}
                        fill="none"
                    />
                </g>
            ))}
        </g>
    );
}

// ---------- Dannelse ----------

const SNITT_X = 120;
const SNITT_B = 1360;
const BUNN = 860;

function Dannelse({ beat }: { beat: number }) {
    // Lagene nedenfra: torv/kull, så sand, så leire. Høydene endrer seg per beat.
    const iDag = beat === 0;
    const torvH = beat <= 1 ? 0 : beat === 2 ? 150 : beat === 3 ? 110 : 60;
    const torvFarge = beat >= 4 ? '#111827' : '#6b4423';
    const sandH = beat >= 3 ? 120 : 0;
    const leireH = beat >= 3 ? 110 : 0;
    const grunn = 120; // fjell under alt
    const torvY = BUNN - grunn - torvH;
    const sandY = torvY - sandH;
    const leireY = sandY - leireH;
    const sumpY = BUNN - grunn - torvH;

    return (
        <g>
            {/* Fjell i bunnen */}
            <rect x={SNITT_X} y={BUNN - grunn} width={SNITT_B} height={grunn} fill="#9ca3af" />
            {iDag ? (
                <g>
                    <rect
                        x={SNITT_X}
                        y={300}
                        width={SNITT_B}
                        height={BUNN - grunn - 300}
                        fill="#c9a66b"
                    />
                    <rect x={SNITT_X} y={300} width={SNITT_B} height={24} fill="#6aa84f" />
                    <rect x={SNITT_X} y={560} width={SNITT_B} height={70} fill="#111827" />
                    <Merke
                        x={800}
                        y={595}
                        tekst="Kull: en svart stein som brenner"
                        bakgrunn="#ffffff"
                    />
                    <Tekst x={SNITT_X + 20} y={280} anker="start" str={38}>
                        I dag
                    </Tekst>
                    {/* En kullklump som brenner, på bakken */}
                    <g transform="translate(1240 300)">
                        <path d="M -60 0 L -40 -50 L 10 -64 L 55 -36 L 60 0 Z" fill="#111827" />
                        <motion.path
                            d="M -30 -50 Q -20 -130 0 -110 Q 10 -170 25 -100 Q 45 -140 40 -55 Z"
                            fill="#f97316"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8, delay: 0.4 }}
                        />
                    </g>
                </g>
            ) : (
                <g>
                    {/* Torv eller kull */}
                    <motion.rect
                        x={SNITT_X}
                        width={SNITT_B}
                        initial={false}
                        animate={{ y: torvY, height: torvH, fill: torvFarge }}
                        transition={{ duration: 1.2 }}
                    />
                    <motion.rect
                        x={SNITT_X}
                        width={SNITT_B}
                        initial={false}
                        animate={{ y: sandY, height: sandH }}
                        transition={{ duration: 1.2 }}
                        fill="#e3c98f"
                    />
                    <motion.rect
                        x={SNITT_X}
                        width={SNITT_B}
                        initial={false}
                        animate={{ y: leireY, height: leireH }}
                        transition={{ duration: 1.2, delay: 0.3 }}
                        fill="#a8896b"
                    />
                    {beat === 1 && (
                        <g>
                            <rect
                                x={SNITT_X}
                                y={sumpY - 50}
                                width={SNITT_B}
                                height={50}
                                fill="#7fb3d5"
                                opacity={0.8}
                            />
                            {[220, 380, 520, 700, 860, 1010, 1180, 1330].map((x, i) => (
                                <Bregne key={x} x={x} y={sumpY - 10} h={200 + (i % 3) * 60} />
                            ))}
                        </g>
                    )}
                    {beat === 2 && (
                        <g>
                            {[260, 560, 900, 1250].map((x) => (
                                <path
                                    key={x}
                                    d={`M ${x - 80} ${torvY + 40} q 60 -30 160 -10`}
                                    stroke="#3f2a14"
                                    strokeWidth={8}
                                    fill="none"
                                />
                            ))}
                        </g>
                    )}
                    {beat >= 2 && (
                        <Merke
                            x={800}
                            y={torvY + torvH / 2}
                            tekst={beat >= 4 ? 'Kull' : 'Torv: rester av planter'}
                            bakgrunn={beat >= 4 ? '#ffffff' : '#fff7ed'}
                        />
                    )}
                    {beat >= 3 && (
                        <>
                            <Merke x={800} y={sandY + sandH / 2} tekst="Sand" />
                            <Merke x={800} y={leireY + leireH / 2} tekst="Leire" />
                        </>
                    )}
                    {beat === 4 && (
                        <g>
                            {[300, 1300].map((x) => (
                                <g key={x}>
                                    <path
                                        d={`M ${x} ${leireY - 150} L ${x} ${leireY - 30}`}
                                        stroke="#0f172a"
                                        strokeWidth={14}
                                    />
                                    <path
                                        d={`M ${x - 30} ${leireY - 60} L ${x} ${leireY - 20} L ${x + 30} ${leireY - 60} Z`}
                                        fill="#0f172a"
                                    />
                                </g>
                            ))}
                            <Tekst x={800} y={leireY - 70} str={44}>
                                Trykk og varme
                            </Tekst>
                            <rect
                                x={SNITT_X}
                                y={BUNN - grunn}
                                width={SNITT_B}
                                height={grunn}
                                fill="#dc2626"
                                opacity={0.45}
                            />
                            <Merke x={800} y={BUNN - grunn / 2} tekst="Varme" bakgrunn="#fee2e2" />
                        </g>
                    )}
                    {beat <= 4 && (
                        <Tekst x={800} y={110} str={46}>
                            {beat === 1
                                ? 'For millioner av år siden: sump'
                                : beat === 2
                                  ? 'Plantene dør og blir til torv'
                                  : beat === 3
                                    ? 'Nye lag oppå'
                                    : 'Trykk og varme: torven blir kull'}
                        </Tekst>
                    )}
                </g>
            )}
        </g>
    );
}

/** Kull, olje og gass som tre kort (beat 5 i dannelse). */
function Fossilt() {
    const kort = [
        { navn: 'Kull', farge: '#111827' },
        { navn: 'Olje', farge: '#78350f' },
        { navn: 'Gass', farge: '#2563eb' },
    ];
    return (
        <g>
            <rect x={250} y={110} width={1100} height={280} rx={28} fill="#ffffff" opacity={0.97} />
            <text x={800} y={190} textAnchor="middle" fontSize={46} fontWeight={800} fill="#0f172a">
                Fossilt brensel: fra planter og dyr
            </text>
            {kort.map((k, i) => (
                <g key={k.navn} transform={`translate(${430 + i * 340} 300)`}>
                    {i === 0 && (
                        <path d="M -50 30 L -34 -18 L 8 -30 L 46 -8 L 50 30 Z" fill={k.farge} />
                    )}
                    {i === 1 && (
                        <path
                            d="M 0 -40 Q 36 6 30 20 A 30 30 0 1 1 -30 20 Q -36 6 0 -40 Z"
                            fill={k.farge}
                        />
                    )}
                    {i === 2 && (
                        <path
                            d="M -26 30 Q -40 -10 -6 -40 Q -8 -6 12 -14 Q 40 6 26 30 Z"
                            fill={k.farge}
                        />
                    )}
                    <text x={80} y={16} fontSize={44} fontWeight={800} fill="#0f172a">
                        {k.navn}
                    </text>
                </g>
            ))}
        </g>
    );
}

// ---------- Batteri ----------

const BAT = { x: 520, y: 300, b: 720, h: 280 };

function Batteri({ beat }: { beat: number }) {
    const fyll = beat === 0 ? 1 : beat === 1 ? 0 : beat === 2 ? 1 : beat === 3 ? 0.15 : 0;
    const tomt = beat === 4;
    return (
        <g>
            {/* Sola og plantene (beat 1-2) */}
            {(beat === 1 || beat === 2) && (
                <Inn k="sol">
                    <circle cx={190} cy={190} r={80} fill="#facc15" />
                    {beat === 1 &&
                        [0, 1, 2].map((i) => (
                            <path
                                key={i}
                                d={`M ${250 + i * 20} ${250 + i * 30} L ${420 + i * 10} ${560 - i * 40}`}
                                stroke="#eab308"
                                strokeWidth={10}
                                strokeDasharray="20 16"
                            />
                        ))}
                    {beat === 1 &&
                        [400, 470].map((x, i) => <Bregne key={x} x={x} y={720} h={180 + i * 40} />)}
                    <Tekst x={190} y={320} str={38}>
                        Sola
                    </Tekst>
                </Inn>
            )}
            {/* Batteriet */}
            <rect
                x={BAT.x}
                y={BAT.y}
                width={BAT.b}
                height={BAT.h}
                rx={30}
                fill="#f8fafc"
                stroke={tomt ? '#dc2626' : '#0f172a'}
                strokeWidth={14}
            />
            <rect
                x={BAT.x + BAT.b}
                y={BAT.y + BAT.h / 2 - 50}
                width={40}
                height={100}
                rx={10}
                fill={tomt ? '#dc2626' : '#0f172a'}
            />
            <motion.rect
                x={BAT.x + 22}
                y={BAT.y + 22}
                height={BAT.h - 44}
                rx={14}
                initial={false}
                animate={{ width: Math.max((BAT.b - 44) * fyll, 0.01) }}
                transition={{ duration: beat === 3 ? 0.9 : 1.6 }}
                fill="#111827"
            />
            {beat === 0 && <Merke x={BAT.x + BAT.b / 2} y={BAT.y + BAT.h / 2} tekst="Kull" />}
            {beat === 2 && (
                <Merke
                    x={BAT.x + BAT.b / 2}
                    y={BAT.y + BAT.h / 2}
                    tekst="Solenergi, lagret i bakken"
                />
            )}
            {beat === 3 && (
                <g>
                    <path
                        d={`M ${BAT.x + 120} ${BAT.y - 20} Q ${BAT.x + 140} ${BAT.y - 130} ${BAT.x + 170} ${BAT.y - 90} Q ${BAT.x + 190} ${BAT.y - 170} ${BAT.x + 220} ${BAT.y - 20} Z`}
                        fill="#f97316"
                    />
                    <Tekst x={BAT.x + 300} y={BAT.y - 50} anker="start" str={40}>
                        Brennes
                    </Tekst>
                </g>
            )}
            {beat === 4 && (
                <>
                    <Merke
                        x={BAT.x + BAT.b / 2}
                        y={BAT.y + BAT.h / 2}
                        tekst="Tomt"
                        bakgrunn="#fee2e2"
                        farge="#b91c1c"
                    />
                    <Merke x={800} y={700} tekst="Ikke-fornybar: lages ikke på nytt i vår tid" />
                </>
            )}
            {/* Tid: samle mot brenne */}
            {(beat === 2 || beat === 3) && (
                <Inn k="tid">
                    <text x={120} y={690} fontSize={38} fontWeight={800} fill="#0f172a">
                        Naturen samlet: millioner av år
                    </text>
                    <motion.rect
                        x={120}
                        y={710}
                        height={40}
                        rx={8}
                        fill="#4d7c0f"
                        initial={{ width: 0 }}
                        animate={{ width: 1360 }}
                        transition={{ duration: 1.6 }}
                    />
                    {beat === 3 && (
                        <>
                            <text x={120} y={810} fontSize={38} fontWeight={800} fill="#0f172a">
                                Vi brenner det: noen minutter
                            </text>
                            <rect x={120} y={830} width={14} height={40} rx={4} fill="#ea580c" />
                        </>
                    )}
                </Inn>
            )}
        </g>
    );
}

// ---------- CO₂ ----------

function Ikonkort({ x, Ikon, navn }: { x: number; Ikon: typeof Car; navn: string }) {
    return (
        <g transform={`translate(${x} 300)`}>
            <rect x={-150} y={0} width={300} height={300} rx={28} fill="#ffffff" />
            <Ikon x={-70} y={40} width={140} height={140} color="#334155" strokeWidth={1.6} />
            <text x={0} y={250} textAnchor="middle" fontSize={40} fontWeight={800} fill="#0f172a">
                {navn}
            </text>
        </g>
    );
}

function Co2({ beat }: { beat: number }) {
    return (
        <AnimatePresence mode="wait">
            {beat === 0 && (
                <Inn k="ga">
                    <Tekst x={800} y={220} str={50}>
                        Fossilt brensel ga oss
                    </Tekst>
                    <Ikonkort x={290} Ikon={Factory} navn="Fabrikker" />
                    <Ikonkort x={630} Ikon={Car} navn="Biler" />
                    <Ikonkort x={970} Ikon={Plane} navn="Fly" />
                    <Ikonkort x={1310} Ikon={Home} navn="Varme hus" />
                </Inn>
            )}
            {beat === 1 && (
                <Inn k="andel">
                    <Tekst x={800} y={200} str={48}>
                        Verdens energi i 2021
                    </Tekst>
                    {Array.from({ length: 100 }, (_, i) => {
                        const kol = i % 10;
                        const rad = Math.floor(i / 10);
                        const fossil = i < 80;
                        return (
                            <motion.rect
                                key={i}
                                x={430 + kol * 56}
                                y={240 + rad * 56}
                                width={48}
                                height={48}
                                rx={8}
                                fill={fossil ? '#1f2937' : '#86efac'}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.2 + i * 0.012 }}
                            />
                        );
                    })}
                    <rect x={1030} y={420} width={36} height={36} rx={6} fill="#1f2937" />
                    <text x={1080} y={450} fontSize={38} fontWeight={800} fill="#0f172a">
                        Fossilt: rundt 80 %
                    </text>
                    <rect x={1030} y={500} width={36} height={36} rx={6} fill="#86efac" />
                    <text x={1080} y={530} fontSize={38} fontWeight={800} fill="#0f172a">
                        Resten
                    </text>
                </Inn>
            )}
            {(beat === 2 || beat === 3) && (
                <Inn k="jorda">
                    {/* Jorda med et lag luft rundt */}
                    <circle cx={430} cy={980} r={520} fill="#2563eb" />
                    <path d="M -90 980 A 520 520 0 0 1 950 980" fill="#16a34a" opacity={0.55} />
                    <motion.path
                        d="M -170 980 A 600 600 0 0 1 1030 980"
                        fill="none"
                        stroke="#94a3b8"
                        initial={false}
                        animate={{ strokeWidth: beat === 3 ? 70 : 40, opacity: 0.6 }}
                        transition={{ duration: 1 }}
                    />
                    {/* Sola sender varme inn, lufta holder den igjen */}
                    <circle cx={1450} cy={140} r={70} fill="#facc15" />
                    <path
                        d="M 1380 180 L 640 460"
                        stroke="#eab308"
                        strokeWidth={10}
                        strokeDasharray="22 14"
                    />
                    <path
                        d="M 600 470 Q 760 330 880 420"
                        stroke="#dc2626"
                        strokeWidth={10}
                        fill="none"
                    />
                    <path d="M 880 420 l -36 -4 l 18 30 z" fill="#dc2626" />
                    {['CO₂', 'CO₂', 'CO₂'].map((t, i) => (
                        <motion.text
                            key={i}
                            x={150 + i * 170}
                            y={[450, 400, 370][i]}
                            fontSize={38}
                            fontWeight={800}
                            fill="#334155"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 + i * 0.25 }}
                        >
                            {t}
                        </motion.text>
                    ))}
                    <Merke
                        x={1110}
                        y={540}
                        tekst="CO₂ holder på varmen"
                        bakgrunn="#fee2e2"
                        farge="#b91c1c"
                    />
                    {beat === 3 && (
                        <g>
                            <rect x={960} y={620} width={620} height={250} rx={24} fill="#ffffff" />
                            <text
                                x={1270}
                                y={672}
                                textAnchor="middle"
                                fontSize={36}
                                fontWeight={800}
                                fill="#0f172a"
                            >
                                CO₂ i lufta
                            </text>
                            <text x={990} y={735} fontSize={34} fontWeight={700} fill="#475569">
                                Før industrien
                            </text>
                            <rect x={1370} y={705} width={120} height={40} rx={6} fill="#94a3b8" />
                            <text x={990} y={815} fontSize={34} fontWeight={700} fill="#475569">
                                Nå: rundt 50 % mer
                            </text>
                            <motion.rect
                                x={1370}
                                y={785}
                                height={40}
                                rx={6}
                                fill="#dc2626"
                                initial={{ width: 120 }}
                                animate={{ width: 180 }}
                                transition={{ duration: 1.2, delay: 0.4 }}
                            />
                        </g>
                    )}
                </Inn>
            )}
            {beat === 4 && (
                <Inn k="kull">
                    <Tekst x={800} y={200} str={48}>
                        Hvem forurenser mest?
                    </Tekst>
                    {[
                        { navn: 'Kull', mest: true },
                        { navn: 'Olje', mest: false },
                        { navn: 'Gass', mest: false },
                    ].map((k, i) => (
                        <g key={k.navn} transform={`translate(${360 + i * 440} 280)`}>
                            <rect
                                x={-170}
                                y={0}
                                width={340}
                                height={360}
                                rx={28}
                                fill="#ffffff"
                                stroke={k.mest ? '#dc2626' : '#cbd5e1'}
                                strokeWidth={k.mest ? 12 : 4}
                            />
                            <Flame
                                x={-60}
                                y={50}
                                width={120}
                                height={120}
                                color={k.mest ? '#dc2626' : '#64748b'}
                            />
                            <text
                                x={0}
                                y={240}
                                textAnchor="middle"
                                fontSize={48}
                                fontWeight={800}
                                fill="#0f172a"
                            >
                                {k.navn}
                            </text>
                        </g>
                    ))}
                    <Merke
                        x={360}
                        y={720}
                        tekst="Forurenser mest"
                        bakgrunn="#dc2626"
                        farge="#ffffff"
                    />
                </Inn>
            )}
        </AnimatePresence>
    );
}

export function EnergiKull({ beat, props }: VisualProps<{ modus: Modus }>) {
    const modus = props.modus ?? 'dannelse';
    const himmel = modus === 'co2' ? '#eef4f8' : modus === 'batteri' ? '#f5f1e8' : '#dbe9f2';
    return (
        <div className="absolute inset-0" style={{ background: himmel }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-full"
            >
                {modus === 'dannelse' && (
                    <>
                        <Dannelse beat={beat} />
                        {beat >= 5 && <Fossilt />}
                    </>
                )}
                {modus === 'batteri' && <Batteri beat={beat} />}
                {modus === 'co2' && <Co2 beat={beat} />}
            </svg>
        </div>
    );
}
