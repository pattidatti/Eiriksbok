import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Check, Flag, RotateCcw, Sparkles, X } from 'lucide-react';

// Enhetsbarometeret: eleven går gjennom hendelsene i artikkelen «Arabisk nasjonalisme» én etter
// én og gjetter om hver hendelse gjorde drømmen om én arabisk nasjon sterkere eller svakere.
// Etter hvert svar tegnes et nytt punkt på en kurve. Til slutt ser eleven hele buen: drømmen
// stiger fram mot 1958 og faller etter 1961 og 1967.
//
// Lyspære-øyeblikket: Drømmen om arabisk enhet vokste raskt når araberne sto sammen mot
// kolonimaktene, men den sprakk da lederne ville at sitt eget land skulle styre, og da
// nederlaget i 1967 fikk mange til å miste troen på den.

type Retning = 'opp' | 'ned';
type Fase = 'aktiv' | 'ferdig';

interface Hendelse {
    aar: string;
    tittel: string;
    tekst: string;
    retning: Retning;
    forklaring: string;
    // Nivå på drømmen ETTER hendelsen, 0-100
    nivaa: number;
}

interface EnhetsbarometeretProps {
    title?: string;
    startNivaa?: number;
    hendelser: Hendelse[];
}

const BREDDE = 560;
const HOYDE = 150;
const MARG = 24;
const VENSTRE = 72;

export function Enhetsbarometeret({
    title = 'Enhetsbarometeret',
    startNivaa = 20,
    hendelser,
}: EnhetsbarometeretProps) {
    const [indeks, setIndeks] = useState(0);
    const [svar, setSvar] = useState<Retning | null>(null);
    const [riktige, setRiktige] = useState(0);
    const [fase, setFase] = useState<Fase>('aktiv');

    const antall = hendelser.length;
    const naa = hendelser[Math.min(indeks, antall - 1)];
    // Punkter som er avslørt: startpunktet + alle hendelser som er besvart
    const avslort = indeks + (svar ? 1 : 0);
    const nivaaer = [startNivaa, ...hendelser.slice(0, avslort).map((h) => h.nivaa)];

    const x = (i: number) => VENSTRE + (i * (BREDDE - VENSTRE - MARG)) / antall;
    const y = (v: number) => HOYDE - MARG - (v / 100) * (HOYDE - 2 * MARG);
    const sti = nivaaer.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(v)}`).join(' ');

    const velg = (r: Retning) => {
        if (svar || fase === 'ferdig') return;
        setSvar(r);
        if (r === naa.retning) setRiktige((n) => n + 1);
    };

    const neste = () => {
        if (indeks + 1 >= antall) {
            setIndeks(antall);
            setSvar(null);
            setFase('ferdig');
            return;
        }
        setIndeks((i) => i + 1);
        setSvar(null);
    };

    const nullstill = () => {
        setIndeks(0);
        setSvar(null);
        setRiktige(0);
        setFase('aktiv');
    };

    const traff = svar !== null && svar === naa.retning;

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-6">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3">
                <Flag className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="min-w-0">
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Gjorde hendelsen drømmen om én arabisk nasjon sterkere eller svakere?
                    </p>
                </div>
                <span className="ml-auto text-xs font-medium text-slate-500 whitespace-nowrap">
                    {Math.min(indeks + 1, antall)} / {antall}
                </span>
            </div>

            {/* Kurven */}
            <div className="px-5 pt-3">
                <svg
                    viewBox={`0 0 ${BREDDE} ${HOYDE}`}
                    className="w-full h-auto bg-slate-50 border border-slate-200 rounded-xl"
                    role="img"
                    aria-label="Kurve som viser hvor sterk drømmen om arabisk enhet var"
                >
                    <line
                        x1={VENSTRE}
                        x2={BREDDE - MARG}
                        y1={y(50)}
                        y2={y(50)}
                        stroke="#e2e8f0"
                        strokeDasharray="4 4"
                    />
                    <text x={8} y={y(100) + 4} fontSize="10" fill="#64748b">
                        Sterk drøm
                    </text>
                    <text x={8} y={y(0) + 4} fontSize="10" fill="#64748b">
                        Svak drøm
                    </text>
                    <motion.path
                        key={nivaaer.length}
                        d={sti}
                        fill="none"
                        stroke="#4f46e5"
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: nivaaer.length > 1 ? 0.85 : 1 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.5 }}
                    />
                    {nivaaer.map((v, i) => (
                        <motion.circle
                            key={i}
                            cx={x(i)}
                            cy={y(v)}
                            r={i === 0 ? 4 : 6}
                            fill={i === 0 ? '#94a3b8' : '#4f46e5'}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                        />
                    ))}
                    {nivaaer.slice(1).map((_, i) => (
                        <text
                            key={`aar-${i}`}
                            x={x(i + 1)}
                            y={HOYDE - 6}
                            fontSize="10"
                            fill="#475569"
                            textAnchor="middle"
                        >
                            {hendelser[i].aar}
                        </text>
                    ))}
                </svg>
            </div>

            {/* Hendelseskort */}
            <div className="px-5 py-3">
                <AnimatePresence mode="wait">
                    {fase === 'aktiv' ? (
                        <motion.div
                            key={indeks}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-4"
                        >
                            <div className="text-xs font-semibold text-indigo-600">{naa.aar}</div>
                            <div className="font-semibold text-slate-800">{naa.tittel}</div>
                            <p className="text-sm text-slate-600 mt-1">{naa.tekst}</p>
                            <div className="grid grid-cols-2 gap-2 mt-3">
                                {(['opp', 'ned'] as Retning[]).map((r) => {
                                    const valgt = svar === r;
                                    const fasit = svar !== null && naa.retning === r;
                                    let farge =
                                        'bg-white border-slate-200 text-slate-700 hover:shadow-md';
                                    if (fasit) farge = 'bg-emerald-50 border-emerald-300 text-emerald-700';
                                    else if (valgt) farge = 'bg-rose-50 border-rose-300 text-rose-700';
                                    return (
                                        <motion.button
                                            key={r}
                                            whileTap={{ scale: 0.96 }}
                                            onClick={() => velg(r)}
                                            disabled={svar !== null}
                                            className={`flex items-center justify-center gap-2 border rounded-xl px-3 py-2 text-sm font-medium shadow-sm ${farge}`}
                                        >
                                            {r === 'opp' ? (
                                                <ArrowUp className="w-4 h-4" />
                                            ) : (
                                                <ArrowDown className="w-4 h-4" />
                                            )}
                                            {r === 'opp' ? 'Sterkere drøm' : 'Svakere drøm'}
                                        </motion.button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="ferdig"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                            className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-800"
                        >
                            <div className="flex items-center gap-2 font-semibold">
                                <motion.span
                                    initial={{ rotate: -30, scale: 0 }}
                                    animate={{ rotate: 0, scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                                >
                                    <Sparkles className="w-5 h-5" />
                                </motion.span>
                                Du traff på {riktige} av {antall}
                            </div>
                            <p className="text-sm mt-1">
                                Se på buen. Drømmen vokste mens araberne sto sammen mot
                                kolonimaktene. Den sprakk da lederne ville at sitt eget land
                                skulle styre, og nederlaget i 1967 fikk mange til å miste troen på den.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Tilbakemelding - alltid til stede */}
            <div className="px-5 min-h-[3.5rem]">
                <AnimatePresence mode="wait">
                    {svar !== null && fase === 'aktiv' ? (
                        <motion.div
                            key={`svar-${indeks}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`flex gap-2 px-3 py-2 rounded-lg border text-sm ${
                                traff
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                    : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                        >
                            {traff ? (
                                <Check className="w-4 h-4 mt-0.5 shrink-0" />
                            ) : (
                                <X className="w-4 h-4 mt-0.5 shrink-0" />
                            )}
                            <span>{naa.forklaring}</span>
                        </motion.div>
                    ) : (
                        <motion.p
                            key="hint"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-sm text-slate-400 px-1 py-2"
                        >
                            {fase === 'ferdig'
                                ? 'Trykk «Start på nytt» for å prøve igjen.'
                                : 'Velg en knapp. Kurven viser svaret.'}
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>

            <div className="px-5 pb-4 pt-2 flex items-center justify-between">
                <button
                    onClick={neste}
                    disabled={svar === null || fase === 'ferdig'}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-full px-6 py-2 text-sm font-medium"
                >
                    {indeks + 1 >= antall ? 'Se hele buen' : 'Neste hendelse'}
                </button>
                <button
                    onClick={nullstill}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm"
                >
                    <RotateCcw className="w-4 h-4" />
                    Start på nytt
                </button>
            </div>
        </div>
    );
}
