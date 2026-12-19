import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, Check, X, RotateCcw, Sparkles, Lightbulb } from 'lucide-react';

// Eleven ser ett argument om gangen (to påstander og en konklusjon) og avgjør
// om fornuften holder, eller om det er et lureri. Poenget: å bruke fornuften
// betyr å sjekke om argumentet henger sammen, ikke hvor lærd det høres ut.

interface Slutning {
    pastand1: string;
    pastand2: string;
    konklusjon: string;
    holder: boolean;
    forklaring: string;
}

interface ErasmusSlutningerProps {
    title?: string;
    slutninger?: Slutning[];
    oppsummering?: string;
}

type Svar = 'holder' | 'lureri';
type Phase = 'active' | 'complete';

const STANDARD: Slutning[] = [
    {
        pastand1: 'En stein kan ikke fly.',
        pastand2: 'Mor Nille kan ikke fly.',
        konklusjon: 'Altså er mor Nille en stein.',
        holder: false,
        forklaring:
            'Lureri. Mange ting kan ikke fly: steiner, kuer og mødre. At to ting mangler den samme evnen, gjør dem ikke til det samme. Dette er Erasmus sitt triks i komedien.',
    },
    {
        pastand1: 'Alle mennesker trenger luft for å leve.',
        pastand2: 'Jeppe er et menneske.',
        konklusjon: 'Altså trenger Jeppe luft for å leve.',
        holder: true,
        forklaring:
            'Fornuften holder. Den første påstanden gjelder alle mennesker, og Jeppe er ett av dem. Da må konklusjonen være sann.',
    },
    {
        pastand1: 'Klokkeren i bygda sier at jorda er flat.',
        pastand2: 'Klokkeren er en viktig mann.',
        konklusjon: 'Altså er jorda flat.',
        holder: false,
        forklaring:
            'Lureri. At en person er viktig, betyr ikke at han har rett. Opplysningstiden ville at folk skulle sjekke selv, i stedet for å tro på noe bare fordi en autoritet sa det.',
    },
    {
        pastand1: 'Alle fugler har fjær.',
        pastand2: 'En spurv er en fugl.',
        konklusjon: 'Altså har en spurv fjær.',
        holder: true,
        forklaring:
            'Fornuften holder. Spurven hører til gruppen «fugler», og alle i den gruppen har fjær.',
    },
    {
        pastand1: 'Erasmus har studert i København.',
        pastand2: 'Erasmus kan snakke latin.',
        konklusjon: 'Altså har Erasmus alltid rett.',
        holder: false,
        forklaring:
            'Lureri. Å ha studert og kunne fine ord er ikke det samme som å tenke klart. Holberg ler av folk som bruker lærdom til å vise seg fram.',
    },
    {
        pastand1: 'Alle som drikker opp såpepengene, kommer hjem uten såpe.',
        pastand2: 'Jeppe drakk opp såpepengene på kroa.',
        konklusjon: 'Altså kommer Jeppe hjem uten såpe.',
        holder: true,
        forklaring:
            'Fornuften holder. Hvis den første påstanden stemmer, og Jeppe gjorde akkurat det, må konklusjonen følge. Det vet Nille også.',
    },
];

const STANDARD_OPPSUMMERING =
    'Erasmus hadde rett i at jorda er rund, men han brukte også fornuften til å lure. Bygda holdt fast på det gamle bare fordi det var vanlig. Holberg ler av begge deler. Å tenke fornuftig er å sjekke om argumentet faktisk henger sammen.';

export function ErasmusSlutninger({
    title = 'Fornuft eller lureri?',
    slutninger = STANDARD,
    oppsummering = STANDARD_OPPSUMMERING,
}: ErasmusSlutningerProps) {
    const [index, setIndex] = useState(0);
    const [svar, setSvar] = useState<(Svar | null)[]>(() => slutninger.map(() => null));
    const [phase, setPhase] = useState<Phase>('active');

    const naa = slutninger[index];
    const valgt = svar[index];
    const riktige = svar.filter(
        (s, i) => s !== null && (s === 'holder') === slutninger[i].holder
    ).length;
    const erRiktig = valgt !== null && (valgt === 'holder') === naa.holder;

    const velg = (s: Svar) => {
        if (valgt !== null) return;
        setSvar((prev) => prev.map((v, i) => (i === index ? s : v)));
    };

    const neste = () => {
        if (index < slutninger.length - 1) setIndex(index + 1);
        else setPhase('complete');
    };

    const reset = () => {
        setIndex(0);
        setSvar(slutninger.map(() => null));
        setPhase('active');
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                <Scale className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="flex-1">
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Les argumentet. Holder fornuften, eller er det et lureri?
                    </p>
                </div>
                <div className="flex gap-1.5" aria-label="Fremdrift">
                    {slutninger.map((s, i) => {
                        const v = svar[i];
                        const ok = v !== null && (v === 'holder') === s.holder;
                        return (
                            <motion.span
                                key={i}
                                animate={{ scale: i === index && phase === 'active' ? 1.3 : 1 }}
                                className={`w-2.5 h-2.5 rounded-full ${
                                    v === null
                                        ? i === index
                                            ? 'bg-indigo-400'
                                            : 'bg-slate-200'
                                        : ok
                                          ? 'bg-emerald-400'
                                          : 'bg-rose-400'
                                }`}
                            />
                        );
                    })}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {phase === 'active' ? (
                    <motion.div
                        key={`kort-${index}`}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.25 }}
                        className="p-6"
                    >
                        {/* Argumentet */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
                            <p className="text-slate-700">
                                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 mr-2">
                                    1
                                </span>
                                {naa.pastand1}
                            </p>
                            <p className="text-slate-700">
                                <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 mr-2">
                                    2
                                </span>
                                {naa.pastand2}
                            </p>
                            <div className="border-t border-dashed border-slate-300 pt-2">
                                <p className="font-semibold text-slate-800">{naa.konklusjon}</p>
                            </div>
                        </div>

                        {/* Valg */}
                        <div className="grid grid-cols-2 gap-3 mt-4">
                            {(['holder', 'lureri'] as Svar[]).map((s) => {
                                const erValgt = valgt === s;
                                const fasit = (s === 'holder') === naa.holder;
                                let stil =
                                    'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:shadow-md';
                                if (valgt !== null) {
                                    if (fasit)
                                        stil = 'bg-emerald-50 border-emerald-300 text-emerald-700';
                                    else if (erValgt)
                                        stil = 'bg-rose-50 border-rose-300 text-rose-700';
                                    else stil = 'bg-white border-slate-200 text-slate-400';
                                }
                                return (
                                    <motion.button
                                        key={s}
                                        whileTap={{ scale: 0.96 }}
                                        animate={
                                            erValgt && !fasit ? { x: [0, -6, 6, -4, 4, 0] } : {}
                                        }
                                        onClick={() => velg(s)}
                                        disabled={valgt !== null}
                                        className={`border-2 rounded-xl py-3 px-4 font-medium flex items-center justify-center gap-2 ${stil}`}
                                    >
                                        {s === 'holder' ? (
                                            <Check className="w-4 h-4" />
                                        ) : (
                                            <X className="w-4 h-4" />
                                        )}
                                        {s === 'holder' ? 'Fornuften holder' : 'Lureri'}
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* Feedback-sone */}
                        <div className="mt-4 min-h-[4.5rem]">
                            <AnimatePresence mode="wait">
                                {valgt === null ? (
                                    <motion.p
                                        key="vent"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm"
                                    >
                                        Tips: Spør deg selv om konklusjonen må være sann hvis
                                        påstand 1 og 2 er sanne.
                                    </motion.p>
                                ) : (
                                    <motion.p
                                        key="svar"
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className={`px-4 py-3 rounded-lg border text-sm ${
                                            erRiktig
                                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                                : 'bg-rose-50 border-rose-200 text-rose-700'
                                        }`}
                                    >
                                        {erRiktig ? 'Riktig! ' : 'Ikke helt. '}
                                        {naa.forklaring}
                                    </motion.p>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="ferdig"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                        className="p-6"
                    >
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center">
                            <motion.div
                                initial={{ rotate: -20, scale: 0 }}
                                animate={{ rotate: 0, scale: 1 }}
                                transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.1 }}
                                className="inline-flex w-12 h-12 rounded-full bg-emerald-500 text-white items-center justify-center mb-3"
                            >
                                <Sparkles className="w-6 h-6" />
                            </motion.div>
                            <p className="text-lg font-semibold text-emerald-800">
                                {riktige} av {slutninger.length} riktige
                            </p>
                            <p className="text-sm text-emerald-700 mt-1">
                                {riktige === slutninger.length
                                    ? 'Du gjennomskuet hvert eneste lureri.'
                                    : 'Prøv igjen og se om du avslører alle lureriene.'}
                            </p>
                        </div>
                        <div className="mt-4 flex gap-3 px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-sm">
                            <Lightbulb className="w-5 h-5 shrink-0 text-blue-500" />
                            <p>{oppsummering}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Kontrollrad */}
            <div className="px-6 pb-5 flex items-center justify-between">
                {phase === 'active' ? (
                    <button
                        onClick={neste}
                        disabled={valgt === null}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-full px-6 py-2 text-sm font-medium"
                    >
                        {index < slutninger.length - 1 ? 'Neste argument' : 'Se resultatet'}
                    </button>
                ) : (
                    <span className="text-sm text-slate-500">Ferdig!</span>
                )}
                <button
                    onClick={reset}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm flex items-center gap-1.5"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
