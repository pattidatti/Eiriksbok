import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Syringe,
    Tent,
    Smartphone,
    Factory,
    Landmark,
    GraduationCap,
    HandCoins,
    HeartPulse,
    Hourglass,
    MessageCircle,
    Plus,
    Minus,
    Send,
    RotateCcw,
    Sparkles,
} from 'lucide-react';

type IconKey = 'vaccine' | 'relief' | 'cash' | 'factory' | 'government' | 'school';
type Level = 0 | 1 | 2 | 3;

interface AidOption {
    id: string;
    label: string;
    // Kort forklaring av hva pengene går til
    description: string;
    icon: IconKey;
    // Hvor raskt tiltaket hjelper folk (0-3)
    now: Level;
    // Hvor lenge virkningen varer (0-3)
    lasting: Level;
    // Hvor mye folk som får hjelpen, selv får bestemme (0-3)
    voice: Level;
    // Om tiltaket er planlagt uten å spørre de som skal få hjelp
    risky?: boolean;
    // Hva som skjer når eleven legger en pott her
    feedback: string;
}

interface Verdicts {
    // Mye penger til et prosjekt planlagt utenfra
    risky: string;
    // Hjelper her og nå, men lite varer
    short: string;
    // Spredt og målrettet
    balanced: string;
}

interface BistandsBudsjettetProps {
    title?: string;
    budget?: string;
    pots?: number;
    options: AidOption[];
    verdicts: Verdicts;
    conclusion: string;
}

type Phase = 'idle' | 'active' | 'complete';
type Outcome = keyof Verdicts;

const ICONS: Record<IconKey, typeof Syringe> = {
    vaccine: Syringe,
    relief: Tent,
    cash: Smartphone,
    factory: Factory,
    government: Landmark,
    school: GraduationCap,
};

const METERS = [
    {
        key: 'now' as const,
        label: 'Hjelper med en gang',
        icon: HeartPulse,
        bar: 'bg-rose-500',
        text: 'text-rose-700',
    },
    {
        key: 'lasting' as const,
        label: 'Varer i mange år',
        icon: Hourglass,
        bar: 'bg-indigo-500',
        text: 'text-indigo-700',
    },
    {
        key: 'voice' as const,
        label: 'Folk bestemmer selv',
        icon: MessageCircle,
        bar: 'bg-emerald-500',
        text: 'text-emerald-700',
    },
];

const OUTCOME_STYLE: Record<Outcome, string> = {
    risky: 'bg-rose-50 border-rose-200 text-rose-800',
    short: 'bg-amber-50 border-amber-200 text-amber-800',
    balanced: 'bg-emerald-50 border-emerald-200 text-emerald-800',
};

const OUTCOME_TITLE: Record<Outcome, string> = {
    risky: 'Mange penger - men ingen spurte folk først',
    short: 'Hjelper nå - men lite blir igjen',
    balanced: 'Spredt og målrettet',
};

export function BistandsBudsjettet({
    title = 'Fordel bistandsbudsjettet',
    budget = '100 millioner kroner',
    pots = 5,
    options,
    verdicts,
    conclusion,
}: BistandsBudsjettetProps) {
    const [phase, setPhase] = useState<Phase>('idle');
    const [alloc, setAlloc] = useState<Record<string, number>>({});
    const [lastId, setLastId] = useState<string | null>(null);

    const used = Object.values(alloc).reduce((sum, n) => sum + n, 0);
    const left = pots - used;
    const full = left === 0;
    const last = options.find((o) => o.id === lastId) ?? null;
    const maxTotal = pots * 3;

    const totals = { now: 0, lasting: 0, voice: 0 };
    let riskyPots = 0;
    for (const o of options) {
        const n = alloc[o.id] ?? 0;
        totals.now += n * o.now;
        totals.lasting += n * o.lasting;
        totals.voice += n * o.voice;
        if (o.risky) riskyPots += n;
    }

    let outcome: Outcome = 'balanced';
    if (riskyPots >= 2) outcome = 'risky';
    else if (totals.lasting / maxTotal < 0.45) outcome = 'short';

    const change = (id: string, delta: 1 | -1) => {
        if (phase === 'complete') return;
        const current = alloc[id] ?? 0;
        if (delta === 1 && full) return;
        if (delta === -1 && current === 0) return;
        setAlloc((prev) => ({ ...prev, [id]: current + delta }));
        setLastId(delta === 1 ? id : null);
        setPhase('active');
    };

    const handleReset = () => {
        setPhase('idle');
        setAlloc({});
        setLastId(null);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <HandCoins className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="flex-1">
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Du har {budget} delt i {pots} potter. Trykk + for å legge en pott på et
                        tiltak.
                    </p>
                </div>
                {/* Pottene som er igjen */}
                <div className="hidden sm:flex items-center gap-1" aria-label={`${left} potter igjen`}>
                    {Array.from({ length: pots }).map((_, i) => (
                        <motion.span
                            key={i}
                            initial={false}
                            animate={{
                                scale: i < left ? 1 : 0.7,
                                opacity: i < left ? 1 : 0.25,
                            }}
                            className="w-4 h-4 rounded-full bg-amber-400 border border-amber-500"
                        />
                    ))}
                </div>
            </div>

            <div className="p-5 flex flex-col gap-4">
                {/* Tiltakene */}
                <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {options.map((option) => {
                        const Icon = ICONS[option.icon] ?? HandCoins;
                        const n = alloc[option.id] ?? 0;
                        const active = n > 0;
                        return (
                            <motion.div
                                key={option.id}
                                animate={active ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                                transition={{ duration: 0.3 }}
                                className={`rounded-xl border px-3 py-2.5 flex flex-col gap-2 ${
                                    active
                                        ? 'bg-indigo-50 border-indigo-300 shadow-md'
                                        : 'bg-white border-slate-200 shadow-sm'
                                }`}
                            >
                                <div className="flex items-start gap-2">
                                    <Icon
                                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                                            active ? 'text-indigo-600' : 'text-slate-500'
                                        }`}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-medium text-slate-800 leading-tight">
                                            {option.label}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            {option.description}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex gap-1">
                                        {Array.from({ length: n }).map((_, i) => (
                                            <motion.span
                                                key={i}
                                                initial={{ scale: 0, y: -6 }}
                                                animate={{ scale: 1, y: 0 }}
                                                className="w-3.5 h-3.5 rounded-full bg-amber-400 border border-amber-500"
                                            />
                                        ))}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <motion.button
                                            type="button"
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => change(option.id, -1)}
                                            disabled={n === 0 || phase === 'complete'}
                                            aria-label={`Ta en pott fra ${option.label}`}
                                            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center disabled:opacity-40"
                                        >
                                            <Minus className="w-3.5 h-3.5" />
                                        </motion.button>
                                        <motion.button
                                            type="button"
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => change(option.id, 1)}
                                            disabled={full || phase === 'complete'}
                                            aria-label={`Legg en pott på ${option.label}`}
                                            className="w-7 h-7 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center disabled:bg-slate-200 disabled:text-slate-400"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                        </motion.button>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Målerne */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid gap-3 sm:grid-cols-3">
                    {METERS.map((meter) => {
                        const value = totals[meter.key];
                        const Icon = meter.icon;
                        return (
                            <div key={meter.key}>
                                <div className="flex items-center gap-1.5 mb-1.5">
                                    <Icon className={`w-4 h-4 ${meter.text}`} />
                                    <p className={`text-xs font-semibold ${meter.text}`}>
                                        {meter.label}
                                    </p>
                                </div>
                                <div className="h-3 rounded-full bg-white border border-slate-200 overflow-hidden">
                                    <motion.div
                                        className={`h-full ${meter.bar}`}
                                        initial={false}
                                        animate={{ width: `${(value / maxTotal) * 100}%` }}
                                        transition={{ type: 'spring', stiffness: 160, damping: 18 }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Feedback-sone */}
            <div className="px-5 pb-4">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={phase === 'complete' ? 'complete' : (lastId ? `${lastId}-${used}` : `idle-${used}`)}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`rounded-lg border px-4 py-3 text-sm ${
                            phase === 'complete'
                                ? OUTCOME_STYLE[outcome]
                                : last
                                  ? 'bg-blue-50 border-blue-200 text-blue-800'
                                  : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                    >
                        {phase === 'complete' ? (
                            <div className="flex items-start gap-2">
                                <motion.span
                                    initial={{ rotate: -20, scale: 0.5 }}
                                    animate={{ rotate: 0, scale: [0.5, 1.3, 1] }}
                                    transition={{ duration: 0.6 }}
                                >
                                    <Sparkles className="w-5 h-5 shrink-0" />
                                </motion.span>
                                <div className="space-y-2">
                                    <p className="font-semibold">{OUTCOME_TITLE[outcome]}</p>
                                    <p>{verdicts[outcome]}</p>
                                    <p className="text-slate-700">{conclusion}</p>
                                </div>
                            </div>
                        ) : last ? (
                            <p>{last.feedback}</p>
                        ) : (
                            <p>
                                {used === 0
                                    ? 'Ingen potter er brukt ennå. Trykk + på et tiltak for å legge penger der.'
                                    : `Du tok en pott tilbake. Du har ${left} igjen å fordele.`}
                            </p>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Kontrollrad */}
            <div className="px-5 pb-5 flex items-center justify-between gap-3">
                <button
                    type="button"
                    disabled={!full || phase === 'complete'}
                    onClick={() => setPhase('complete')}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-full px-6 py-2 text-sm font-medium flex items-center gap-2"
                >
                    <Send className="w-4 h-4" />
                    {full ? 'Send pengene' : `Fordel alle pottene (${used}/${pots})`}
                </button>
                <button
                    type="button"
                    onClick={handleReset}
                    className="text-slate-400 hover:text-slate-600 text-sm flex items-center gap-1"
                >
                    <RotateCcw className="w-4 h-4" />
                    {phase === 'complete' ? 'Prøv en ny fordeling' : 'Tilbakestill'}
                </button>
            </div>
        </div>
    );
}
