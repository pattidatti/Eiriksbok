import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Ban,
    Snowflake,
    PlaneTakeoff,
    ShieldOff,
    Fuel,
    Landmark,
    Package,
    Crown,
    Users,
    Home,
    Send,
    RotateCcw,
    Check,
    Sparkles,
} from 'lucide-react';

type IconKey = 'ban' | 'freeze' | 'travel' | 'arms' | 'oil' | 'bank';
type Level = 0 | 1 | 2 | 3;

interface Tool {
    id: string;
    label: string;
    // Kort forklaring av hva tiltaket betyr i praksis
    description: string;
    icon: IconKey;
    // Hvor mye tiltaket presser lederne (0-3)
    press: Level;
    // Hvor mye vanlige folk i landet merker det (0-3)
    people: Level;
    // Hvor mye det koster landene som sanksjonerer (0-3)
    home: Level;
    // Hva som skjer når eleven velger tiltaket
    feedback: string;
}

interface Verdicts {
    // Pakken rammer vanlige folk hardt
    hard: string;
    // Pakken skåner folk, men gir lite press
    soft: string;
    // Pakken er målrettet og gir merkbart press
    balanced: string;
}

interface SanksjonsPakkenProps {
    title?: string;
    countryName?: string;
    tools: Tool[];
    maxPicks?: number;
    verdicts: Verdicts;
    conclusion: string;
}

type Phase = 'idle' | 'active' | 'complete';
type Outcome = keyof Verdicts;

const ICONS: Record<IconKey, typeof Ban> = {
    ban: Ban,
    freeze: Snowflake,
    travel: PlaneTakeoff,
    arms: ShieldOff,
    oil: Fuel,
    bank: Landmark,
};

const METERS = [
    {
        key: 'press' as const,
        label: 'Press på lederne',
        icon: Crown,
        bar: 'bg-indigo-500',
        text: 'text-indigo-700',
    },
    {
        key: 'people' as const,
        label: 'Rammer vanlige folk',
        icon: Users,
        bar: 'bg-rose-500',
        text: 'text-rose-700',
    },
    {
        key: 'home' as const,
        label: 'Koster oss selv',
        icon: Home,
        bar: 'bg-amber-500',
        text: 'text-amber-700',
    },
];

const OUTCOME_STYLE: Record<Outcome, string> = {
    hard: 'bg-rose-50 border-rose-200 text-rose-800',
    soft: 'bg-amber-50 border-amber-200 text-amber-800',
    balanced: 'bg-emerald-50 border-emerald-200 text-emerald-800',
};

const OUTCOME_TITLE: Record<Outcome, string> = {
    hard: 'Hardt press - men vanlige folk betaler',
    soft: 'Skåner folk - men lederne merker lite',
    balanced: 'Målrettet og merkbart',
};

export function SanksjonsPakken({
    title = 'Sett sammen en sanksjonspakke',
    countryName = 'Kordavia',
    tools,
    maxPicks = 3,
    verdicts,
    conclusion,
}: SanksjonsPakkenProps) {
    const [phase, setPhase] = useState<Phase>('idle');
    const [picked, setPicked] = useState<string[]>([]);
    const [lastId, setLastId] = useState<string | null>(null);

    const chosen = tools.filter((t) => picked.includes(t.id));
    const last = tools.find((t) => t.id === lastId) ?? null;
    const maxTotal = maxPicks * 3;
    const totals = {
        press: chosen.reduce((sum, t) => sum + t.press, 0),
        people: chosen.reduce((sum, t) => sum + t.people, 0),
        home: chosen.reduce((sum, t) => sum + t.home, 0),
    };
    const full = picked.length === maxPicks;

    let outcome: Outcome = 'balanced';
    if (totals.people >= 3) outcome = 'hard';
    else if (totals.press <= 4) outcome = 'soft';

    const toggleTool = (id: string) => {
        if (phase === 'complete') return;
        if (picked.includes(id)) {
            setPicked((prev) => prev.filter((p) => p !== id));
            setLastId(null);
            return;
        }
        if (full) return;
        setPicked((prev) => [...prev, id]);
        setLastId(id);
        setPhase('active');
    };

    const handleReset = () => {
        setPhase('idle');
        setPicked([]);
        setLastId(null);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <Package className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Velg {maxPicks} tiltak mot det tenkte landet {countryName}, og se hvem som
                        merker dem.
                    </p>
                </div>
            </div>

            <div className="p-5 flex flex-col gap-4">
                {/* Verktøykassa */}
                <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {tools.map((tool) => {
                        const Icon = ICONS[tool.icon] ?? Ban;
                        const isPicked = picked.includes(tool.id);
                        const locked = !isPicked && (full || phase === 'complete');
                        return (
                            <motion.button
                                key={tool.id}
                                type="button"
                                whileTap={locked ? undefined : { scale: 0.97 }}
                                animate={isPicked ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                                transition={{ duration: 0.3 }}
                                onClick={() => toggleTool(tool.id)}
                                disabled={locked}
                                className={`text-left rounded-xl border px-3 py-2.5 flex items-start gap-2 ${
                                    isPicked
                                        ? 'bg-indigo-50 border-indigo-300 shadow-md'
                                        : locked
                                          ? 'bg-slate-50 border-slate-200 opacity-50'
                                          : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
                                }`}
                            >
                                <Icon
                                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                                        isPicked ? 'text-indigo-600' : 'text-slate-500'
                                    }`}
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium text-slate-800 leading-tight">
                                        {tool.label}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {tool.description}
                                    </p>
                                </div>
                                {isPicked && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
                            </motion.button>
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
                        key={phase === 'complete' ? 'complete' : (lastId ?? `idle-${picked.length}`)}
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
                                {picked.length === 0
                                    ? 'Ingen tiltak valgt ennå. Trykk på et tiltak for å legge det i pakken.'
                                    : 'Du tok et tiltak ut av pakken. Velg et nytt.'}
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
                    {full
                        ? 'Send pakken'
                        : `Velg ${maxPicks} tiltak (${picked.length}/${maxPicks})`}
                </button>
                <button
                    type="button"
                    onClick={handleReset}
                    className="text-slate-400 hover:text-slate-600 text-sm flex items-center gap-1"
                >
                    <RotateCcw className="w-4 h-4" />
                    {phase === 'complete' ? 'Prøv en ny pakke' : 'Tilbakestill'}
                </button>
            </div>
        </div>
    );
}
