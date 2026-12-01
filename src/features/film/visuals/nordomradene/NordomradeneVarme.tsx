import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { VisualProps } from '../../types';

/**
 * Isen og varmen i tall:
 *
 * - beat 0: somrene siden 1978 som en stripe, der de 20 siste er de 20 med minst is.
 * - beat 1: Arktis blir varmere (termometeret stiger).
 * - beat 2: oppvarmingen 1979-2021: Arktis nesten fire ganger så fort som resten av jorda.
 * - beat 3: Barentshavet enda raskere. Artikkelen gir ikke tallet, så søylen har ingen topp.
 */

const B = 1600;
const H = 900;
const BUNN = 760;
const EN = 108; // høyden for «resten av jorda»

const KORT = [
    {
        tittel: 'De 20 siste somrene',
        tekst: 'alle blant de 20 med minst is siden målingene startet',
    },
    { tittel: 'Arktis blir varmere', tekst: 'grunnen til at isen blir mindre' },
    { tittel: 'Hvor fort ble det varmere?', tekst: '1979 til 2021, en studie fra Finland' },
    { tittel: 'Barentshavet', tekst: 'mellom Norge og Svalbard: enda raskere' },
];

function Vis({ nar, children }: { nar: boolean; children: ReactNode }) {
    if (!nar) return null;
    return (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>
            {children}
        </motion.g>
    );
}

function T({
    x,
    y,
    tekst,
    storrelse = 38,
    farge = '#0f172a',
    anker = 'middle',
    vekt = 800,
}: {
    x: number;
    y: number;
    tekst: string;
    storrelse?: number;
    farge?: string;
    anker?: 'start' | 'middle' | 'end';
    vekt?: number;
}) {
    return (
        <text x={x} y={y} textAnchor={anker} fontSize={storrelse} fontWeight={vekt} fill={farge}>
            {tekst}
        </text>
    );
}

function Stripe() {
    // Bredden er proporsjonal med antall år: ca. 29 somre før, 20 røde.
    const x0 = 110;
    const gra = 790;
    const start = x0 + gra + 10;
    const bredde = 23.5;
    const mellom = 4;
    return (
        <g>
            <rect x={x0} y={400} width={gra} height={150} rx={10} fill="#cbd5e1" />
            <T x={x0 + gra / 2} y={488} tekst="Somrene før" farge="#334155" />
            {Array.from({ length: 20 }, (_, i) => (
                <motion.rect
                    key={i}
                    x={start + i * (bredde + mellom)}
                    y={400}
                    width={bredde}
                    height={150}
                    rx={5}
                    fill="#dc2626"
                    initial={{ opacity: 0, scaleY: 0.2 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    style={{ transformOrigin: 'center', transformBox: 'fill-box' }}
                    transition={{ delay: 0.4 + i * 0.08, duration: 0.4 }}
                />
            ))}
            <T x={x0} y={610} tekst="1978" anker="start" storrelse={34} farge="#475569" />
            <T
                x={start + 20 * (bredde + mellom) - mellom}
                y={610}
                tekst="2026"
                anker="end"
                storrelse={34}
                farge="#475569"
            />
            <T
                x={start + (20 * (bredde + mellom)) / 2}
                y={370}
                tekst="de 20 siste"
                farge="#b91c1c"
            />
            <T
                x={start + (20 * (bredde + mellom)) / 2}
                y={680}
                tekst="alle blant de 20 med minst is"
                farge="#b91c1c"
                storrelse={34}
            />
        </g>
    );
}

function Termometer() {
    const x = B / 2;
    return (
        <g>
            <rect
                x={x - 34}
                y={230}
                width={68}
                height={420}
                rx={34}
                fill="#e2e8f0"
                stroke="#94a3b8"
                strokeWidth={6}
            />
            <circle cx={x} cy={680} r={70} fill="#dc2626" stroke="#94a3b8" strokeWidth={6} />
            <motion.rect
                x={x - 20}
                width={40}
                rx={20}
                fill="#dc2626"
                initial={{ y: 600, height: 80 }}
                animate={{ y: 300, height: 380 }}
                transition={{ duration: 3, ease: 'easeOut' }}
            />
            {[0, 1, 2, 3, 4].map((i) => (
                <line
                    key={i}
                    x1={x + 40}
                    x2={x + 70}
                    y1={290 + i * 80}
                    y2={290 + i * 80}
                    stroke="#94a3b8"
                    strokeWidth={5}
                />
            ))}
            <T x={x + 120} y={360} tekst="Arktis" anker="start" storrelse={52} vekt={900} />
            <T
                x={x + 120}
                y={420}
                tekst="blir varmere"
                anker="start"
                storrelse={40}
                farge="#b91c1c"
            />
        </g>
    );
}

function Soyle({
    x,
    hoyde,
    farge,
    navn,
    merke,
    apen = false,
}: {
    x: number;
    hoyde: number;
    farge: string;
    navn: string;
    merke: string;
    apen?: boolean;
}) {
    const b = 230;
    return (
        <g>
            {apen && (
                <defs>
                    <linearGradient id="nord-apen" x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0" stopColor={farge} stopOpacity={1} />
                        <stop offset="0.7" stopColor={farge} stopOpacity={0.9} />
                        <stop offset="1" stopColor={farge} stopOpacity={0} />
                    </linearGradient>
                </defs>
            )}
            <motion.rect
                x={x - b / 2}
                width={b}
                rx={8}
                fill={apen ? 'url(#nord-apen)' : farge}
                initial={{ y: BUNN, height: 0 }}
                animate={{ y: BUNN - hoyde, height: hoyde }}
                transition={{ duration: 1.6, ease: 'easeOut' }}
            />
            {apen && (
                <motion.path
                    d={`M ${x} ${BUNN - hoyde + 60} L ${x} ${BUNN - hoyde - 10} M ${x - 26} ${BUNN - hoyde + 16} L ${x} ${BUNN - hoyde - 10} L ${x + 26} ${BUNN - hoyde + 16}`}
                    fill="none"
                    stroke="#7f1d1d"
                    strokeWidth={9}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.4 }}
                />
            )}
            <T x={x} y={BUNN + 52} tekst={navn} storrelse={36} />
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
                <T
                    x={x}
                    y={BUNN - hoyde - (apen ? 34 : 22)}
                    tekst={merke}
                    storrelse={40}
                    farge="#7f1d1d"
                    vekt={900}
                />
            </motion.g>
        </g>
    );
}

export function NordomradeneVarme({ beat }: VisualProps) {
    const kort = KORT[Math.min(beat, 3)];
    return (
        <div className="absolute inset-0 overflow-hidden" style={{ background: '#f1f5f9' }}>
            <svg
                viewBox={`0 0 ${B} ${H}`}
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
            >
                <Vis nar={beat === 0}>
                    <Stripe />
                </Vis>
                <Vis nar={beat === 1}>
                    <Termometer />
                </Vis>
                <Vis nar={beat >= 2}>
                    <line x1={150} x2={1450} y1={BUNN} y2={BUNN} stroke="#334155" strokeWidth={5} />
                    <Soyle x={300} hoyde={EN} farge="#94a3b8" navn="Resten av jorda" merke="1 ×" />
                    <Soyle
                        x={720}
                        hoyde={EN * 3.8}
                        farge="#dc2626"
                        navn="Arktis"
                        merke="nesten 4 ×"
                    />
                </Vis>
                <Vis nar={beat >= 3}>
                    <Soyle
                        x={1100}
                        hoyde={480}
                        farge="#991b1b"
                        navn="Barentshavet"
                        merke="enda raskere"
                        apen
                    />
                </Vis>
            </svg>
            <div className="absolute inset-x-0 top-[4%] flex justify-center pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={beat}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="px-6 py-3 rounded-2xl bg-white shadow-xl text-center"
                        style={{ maxWidth: '80%' }}
                    >
                        <div className="text-3xl font-black text-slate-900">{kort.tittel}</div>
                        <div className="text-xl font-semibold text-slate-600 mt-1">
                            {kort.tekst}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
