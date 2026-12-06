import { AnimatePresence, motion } from 'framer-motion';
import {
    BookOpen,
    Bus,
    Coins,
    Fish,
    Globe2,
    HeartPulse,
    Music,
    Receipt,
    Shield,
    Stamp,
    type LucideIcon,
} from 'lucide-react';
import { Flate } from '../shared';
import type { VisualProps } from '../../types';

/**
 * Grønlands selvstyre i to moduser:
 *
 * - `saker`: tidslinja 1979 (hjemmestyre) og 2009 (selvstyre), og sakene som havner hos
 *   Grønland og hos Danmark.
 * - `parlament`: Inatsisartut med 31 seter, loven fra 2009 og valget bare grønlenderne kan ta.
 */

type Modus = 'saker' | 'parlament';

const GRONN = '#0f766e';
const ROD = '#b91c1c';

const GRONLAND_SAKER: { ikon: LucideIcon; tekst: string }[] = [
    { ikon: BookOpen, tekst: 'Skole' },
    { ikon: Bus, tekst: 'Transport' },
    { ikon: Receipt, tekst: 'Skatter' },
    { ikon: Fish, tekst: 'Fiske og fangst' },
    { ikon: Music, tekst: 'Kultur' },
    { ikon: HeartPulse, tekst: 'Mye av helsetjenesten' },
];

const DANMARK_SAKER: { ikon: LucideIcon; tekst: string }[] = [
    { ikon: Shield, tekst: 'Forsvar' },
    { ikon: Stamp, tekst: 'Statsborgerskap' },
    { ikon: Coins, tekst: 'Pengene' },
    { ikon: Globe2, tekst: 'Utenrikspolitikk' },
];

export function ArktisSelvstyre({ beat, props }: VisualProps<{ modus?: Modus }>) {
    const modus: Modus = props.modus ?? 'saker';
    return (
        <Flate bakgrunn="#e8f1f8">
            {modus === 'saker' ? <Saker beat={beat} /> : <Parlament beat={beat} />}
        </Flate>
    );
}

function Overskrift({ tekst }: { tekst: string }) {
    return (
        <div className="absolute inset-x-0 flex justify-center" style={{ top: 18 }}>
            <AnimatePresence mode="wait">
                <motion.div
                    key={tekst}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="px-5 py-2 rounded-2xl bg-white shadow-lg text-slate-900 font-black text-center"
                    style={{ fontSize: 26, maxWidth: 900 }}
                >
                    {tekst}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

function Saker({ beat }: { beat: number }) {
    const tittel = [
        'Grønland: en del av det danske riket',
        '1979: hjemmestyre',
        '2009: selvstyre, gjennom en egen lov',
        'Dette bestemmer Grønland selv',
        'Dette har Danmark fortsatt ansvaret for',
    ][Math.min(beat, 4)];
    return (
        <>
            <Overskrift tekst={tittel} />

            {/* Tidslinja */}
            <div className="absolute" style={{ left: 120, right: 120, top: 100, height: 60 }}>
                <div
                    className="absolute rounded-full bg-slate-300"
                    style={{ left: 0, right: 0, top: 26, height: 8 }}
                />
                <motion.div
                    className="absolute rounded-full"
                    style={{ left: 0, top: 26, height: 8, background: GRONN }}
                    initial={{ width: '0%' }}
                    animate={{ width: beat >= 2 ? '100%' : beat >= 1 ? '35%' : '0%' }}
                    transition={{ duration: 1.2 }}
                />
                {[
                    { ar: '1979', tekst: 'Hjemmestyre', x: '35%', fra: 1 },
                    { ar: '2009', tekst: 'Selvstyre', x: '100%', fra: 2 },
                ].map((m) => (
                    <div key={m.ar} className="absolute" style={{ left: m.x, top: 0, width: 0 }}>
                        <div
                            className="absolute flex flex-col items-center"
                            style={{ left: -90, width: 180, opacity: beat >= m.fra ? 1 : 0.35 }}
                        >
                            <div
                                className="rounded-full border-4 border-white"
                                style={{
                                    width: 30,
                                    height: 30,
                                    marginTop: 15,
                                    background: beat >= m.fra ? GRONN : '#94a3b8',
                                }}
                            />
                            <div
                                className="font-black text-slate-900"
                                style={{ fontSize: 22, lineHeight: 1.1 }}
                            >
                                {m.ar} {m.tekst}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* To kolonner */}
            <Kolonne
                x={30}
                bredde={560}
                tittel="Grønland bestemmer"
                farge={GRONN}
                saker={GRONLAND_SAKER}
                vis={beat >= 3}
                kolonner={2}
                dempet={beat === 4}
                plassholder={
                    beat === 1
                        ? 'Mange egne saker'
                        : beat === 2
                          ? 'Det meste styrer Grønland selv'
                          : undefined
                }
            />
            <Kolonne
                x={620}
                bredde={350}
                tittel="Danmark bestemmer"
                farge={ROD}
                saker={DANMARK_SAKER}
                vis={beat >= 4}
                kolonner={1}
                dempet={false}
            />
        </>
    );
}

function Kolonne({
    x,
    bredde,
    tittel,
    farge,
    saker,
    vis,
    kolonner,
    dempet,
    plassholder,
}: {
    x: number;
    bredde: number;
    tittel: string;
    farge: string;
    saker: { ikon: LucideIcon; tekst: string }[];
    vis: boolean;
    kolonner: number;
    dempet: boolean;
    plassholder?: string;
}) {
    return (
        <div
            className="absolute rounded-2xl bg-white/80 border-4"
            style={{
                left: x,
                top: 200,
                width: bredde,
                height: 340,
                borderColor: farge,
                opacity: dempet ? 0.55 : 1,
            }}
        >
            <div className="font-black text-center mt-2" style={{ color: farge, fontSize: 26 }}>
                {tittel}
            </div>
            <div
                className="grid gap-2 px-3 mt-2"
                style={{ gridTemplateColumns: `repeat(${kolonner}, minmax(0, 1fr))` }}
            >
                {!vis && plassholder && (
                    <motion.div
                        key={plassholder}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="rounded-xl flex items-center justify-center text-white font-black text-center px-4"
                        style={{
                            background: farge,
                            height: 120,
                            fontSize: 28,
                            gridColumn: '1 / -1',
                            marginTop: 40,
                        }}
                    >
                        {plassholder}
                    </motion.div>
                )}
                {vis &&
                    saker.map((s, i) => {
                        const Ikon = s.ikon;
                        return (
                            <motion.div
                                key={s.tekst}
                                initial={{ opacity: 0, y: -40 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 + i * 0.35 }}
                                className="flex items-center gap-2 rounded-xl px-3 shadow"
                                style={{ background: farge, height: 60 }}
                            >
                                <Ikon size={30} color="#fff" style={{ flexShrink: 0 }} />
                                <span
                                    className="text-white font-bold"
                                    style={{ fontSize: 21, lineHeight: 1.1 }}
                                >
                                    {s.tekst}
                                </span>
                            </motion.div>
                        );
                    })}
            </div>
        </div>
    );
}

/** 31 seter i en halvsirkel: 5, 7, 9 og 10 seter i fire rader. */
const SETER: { x: number; y: number }[] = (() => {
    const rader: [number, number][] = [
        [5, 90],
        [7, 135],
        [9, 180],
        [10, 225],
    ];
    const ut: { x: number; y: number }[] = [];
    for (const [n, r] of rader) {
        for (let i = 0; i < n; i++) {
            const a = Math.PI - (i / (n - 1)) * Math.PI;
            ut.push({ x: Math.cos(a) * r, y: -Math.sin(a) * r });
        }
    }
    return ut;
})();

function Parlament({ beat }: { beat: number }) {
    const tittel = [
        'Inatsisartut: Grønlands parlament',
        '31 medlemmer, valgt for fire år av gangen',
        'Loven fra 2009',
        'Bare grønlenderne kan velge',
    ][Math.min(beat, 3)];
    const fylt = beat >= 1;
    const dempet = beat >= 2;
    return (
        <>
            <Overskrift tekst={tittel} />
            <motion.div
                className="absolute"
                style={{ left: 0, top: 0, width: 1000, height: 562 }}
                animate={{ opacity: dempet ? 0.25 : 1 }}
                transition={{ duration: 0.8 }}
            >
                <svg width={1000} height={562} viewBox="0 0 1000 562">
                    <g transform="translate(500 440)">
                        <path
                            d="M -260 0 A 260 260 0 0 1 260 0 Z"
                            fill="#ffffff"
                            stroke="#cbd5e1"
                            strokeWidth={3}
                        />
                        {SETER.map((s, i) => (
                            <motion.circle
                                key={i}
                                cx={s.x}
                                cy={s.y}
                                r={15}
                                initial={{ fill: '#cbd5e1' }}
                                animate={{ fill: fylt ? GRONN : '#cbd5e1' }}
                                transition={{ delay: fylt ? 0.2 + i * 0.06 : 0, duration: 0.3 }}
                            />
                        ))}
                        <rect x={-40} y={-30} width={80} height={30} rx={6} fill="#475569" />
                    </g>
                </svg>
                {beat === 1 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.6 }}
                        className="absolute flex gap-2 items-center"
                        style={{ left: 60, top: 470 }}
                    >
                        {[1, 2, 3, 4].map((n) => (
                            <div
                                key={n}
                                className="rounded-lg flex items-center justify-center font-black text-white"
                                style={{
                                    width: 44,
                                    height: 44,
                                    background: '#0369a1',
                                    fontSize: 22,
                                }}
                            >
                                {n}
                            </div>
                        ))}
                        <span className="font-bold text-slate-800" style={{ fontSize: 22 }}>
                            år mellom hvert valg
                        </span>
                    </motion.div>
                )}
            </motion.div>

            {beat === 2 && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute rounded-2xl bg-white shadow-xl border-l-[12px] px-6 py-4"
                    style={{ left: 170, top: 170, width: 660, borderColor: GRONN }}
                >
                    <div
                        className="font-black text-slate-900"
                        style={{ fontSize: 30, lineHeight: 1.2 }}
                    >
                        Grønlenderne er et eget folk
                    </div>
                    <div
                        className="font-bold text-slate-700 mt-2"
                        style={{ fontSize: 24, lineHeight: 1.25 }}
                    >
                        med rett til selvbestemmelse
                    </div>
                </motion.div>
            )}
            {beat >= 3 && <Veivalg />}
        </>
    );
}

function Veivalg() {
    return (
        <div className="absolute" style={{ left: 0, top: 0, width: 1000, height: 562 }}>
            <svg width={1000} height={562} viewBox="0 0 1000 562" className="absolute inset-0">
                <motion.path
                    d="M 500 250 C 500 330 270 320 260 390"
                    fill="none"
                    stroke="#64748b"
                    strokeWidth={8}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1, delay: 0.4 }}
                />
                <motion.path
                    d="M 500 250 C 500 330 730 320 740 390"
                    fill="none"
                    stroke="#64748b"
                    strokeWidth={8}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1, delay: 0.4 }}
                />
            </svg>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute rounded-2xl text-white font-black text-center shadow-xl px-4 py-3"
                style={{ left: 330, top: 150, width: 340, background: GRONN, fontSize: 26 }}
            >
                Grønlenderne velger
            </motion.div>
            {[
                { tekst: 'Fortsette å høre til Danmark', x: 90, farge: ROD },
                { tekst: 'Bli et eget land', x: 570, farge: GRONN },
            ].map((k, i) => (
                <motion.div
                    key={k.tekst}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.2 + i * 0.3 }}
                    className="absolute rounded-2xl bg-white font-black text-center shadow-xl px-3 py-3 border-4"
                    style={{
                        left: k.x,
                        top: 400,
                        width: 340,
                        borderColor: k.farge,
                        color: k.farge,
                        fontSize: 25,
                    }}
                >
                    {k.tekst}
                </motion.div>
            ))}
        </div>
    );
}
