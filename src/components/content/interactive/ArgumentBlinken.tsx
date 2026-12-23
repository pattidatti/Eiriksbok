import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowRight,
    MessageCircle,
    Navigation,
    RotateCcw,
    Shuffle,
    Sparkles,
    Target,
    User,
    Wheat,
} from 'lucide-react';

type TargetId = 'saken' | 'personen' | 'stråmannen' | 'sidesporet';

interface Round {
    speaker: string;
    claim: string;
    replier: string;
    reply: string;
    hits: TargetId;
    explain: string;
}

interface ArgumentBlinkenProps {
    title?: string;
    rounds?: Round[];
}

const TARGETS: { id: TargetId; label: string; hint: string; icon: typeof Target }[] = [
    { id: 'saken', label: 'Saken', hint: 'Svarer på det som ble sagt', icon: Target },
    { id: 'personen', label: 'Personen', hint: 'Går løs på den som sa det', icon: User },
    { id: 'stråmannen', label: 'Stråmannen', hint: 'Svarer på noe ingen har sagt', icon: Wheat },
    { id: 'sidesporet', label: 'Sidesporet', hint: 'Begynner på et annet tema', icon: Shuffle },
];

const DEFAULT_ROUNDS: Round[] = [
    {
        speaker: 'Amina',
        claim: 'Vi bør få lengre friminutt, fordi vi følger bedre med etter en pause.',
        replier: 'Jonas',
        reply: 'Det sier du bare fordi du er lat!',
        hits: 'personen',
        explain:
            'Jonas snakker om Amina, ikke om friminuttene. Om elever følger bedre med etter en pause, vet vi fortsatt ingenting om.',
    },
    {
        speaker: 'Sara',
        claim: 'Kantina bør selge mer frukt, fordi mange er sultne før siste time.',
        replier: 'Emil',
        reply: 'Så du vil forby boller? Da får vi jo aldri noe godt!',
        hits: 'stråmannen',
        explain:
            'Sara sa ingenting om å forby boller. Emil har laget en ny mening til henne, og den er lettere å slå ned.',
    },
    {
        speaker: 'Ida',
        claim: 'Klassen bør dra til Bergen, fordi der kan vi se steder vi har lest om.',
        replier: 'Liam',
        reply: 'Jeg er uenig. Turen koster 3000 kroner per elev, og det har ikke alle råd til.',
        hits: 'saken',
        explain:
            'Liam er uenig, men han holder seg til turen og gir en grunn. Dette er et saklig svar, og nå kan de to diskutere videre.',
    },
    {
        speaker: 'Noor',
        claim: 'Vi bør få mindre lekser, fordi mange ikke rekker å sove nok.',
        replier: 'Oskar',
        reply: 'Men har du sett hvor dyr bussen har blitt?',
        hits: 'sidesporet',
        explain:
            'Bussprisen kan være viktig, men den har ingenting med lekser og søvn å gjøre. Oskar har byttet tema.',
    },
    {
        speaker: 'Mamma',
        claim: 'Legg bort mobilen før du skal sove, så sovner du lettere.',
        replier: 'Theo',
        reply: 'Du sitter jo på mobilen hver kveld selv!',
        hits: 'personen',
        explain:
            'Theo kan ha rett i at mamma gjør det samme. Men rådet kan være godt selv om hun ikke følger det.',
    },
    {
        speaker: 'Kasper',
        claim: 'Vi må få bruke mobilen i timen, fordi vi trenger den til å regne.',
        replier: 'Live',
        reply: 'Den grunnen holder ikke. Vi har jo kalkulator på skolemaskinen.',
        hits: 'saken',
        explain:
            'Live er streng, men hun svarer på akkurat den grunnen Kasper ga. Du kan være helt uenig og saklig på samme tid.',
    },
];

export function ArgumentBlinken({
    title = 'Hva treffer svaret?',
    rounds = DEFAULT_ROUNDS,
}: ArgumentBlinkenProps) {
    const [index, setIndex] = useState(0);
    const [guess, setGuess] = useState<TargetId | null>(null);
    const [score, setScore] = useState(0);

    const done = index >= rounds.length;
    const round = rounds[Math.min(index, rounds.length - 1)];
    const correct = guess === round.hits;
    const onTarget = rounds.filter((r) => r.hits === 'saken').length;
    const hitLabel = TARGETS.find((t) => t.id === round.hits)?.label.toLowerCase();

    const shoot = (id: TargetId) => {
        if (guess) return;
        setGuess(id);
        if (id === round.hits) setScore((s) => s + 1);
    };

    const next = () => {
        setIndex((i) => i + 1);
        setGuess(null);
    };

    const reset = () => {
        setIndex(0);
        setGuess(null);
        setScore(0);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3">
                <Target className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Les svaret. Trykk på det du tror pilen treffer.
                    </p>
                </div>
                <div className="flex gap-1.5 shrink-0" aria-hidden="true">
                    {rounds.map((r, i) => (
                        <span
                            key={r.claim}
                            className={`w-2.5 h-2.5 rounded-full ${
                                i < index
                                    ? 'bg-emerald-400'
                                    : i === index
                                      ? 'bg-indigo-500'
                                      : 'bg-slate-200'
                            }`}
                        />
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {done ? (
                    <motion.div
                        key="done"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="p-6 text-center"
                    >
                        <motion.div
                            initial={{ rotate: -20, scale: 0 }}
                            animate={{ rotate: 0, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                            className="mx-auto mb-3 w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center"
                        >
                            <Sparkles className="w-7 h-7 text-emerald-600" />
                        </motion.div>
                        <p className="text-lg font-semibold text-slate-800">
                            Du så riktig i {score} av {rounds.length} runder
                        </p>
                        <p className="mt-2 text-sm text-slate-600 max-w-xl mx-auto">
                            Bare {onTarget} av {rounds.length} svar traff saken. De andre hørtes kanskje
                            smarte ut, men argumentet sto igjen uten en ripe. Spør deg selv neste gang:
                            Svarer dette på det som faktisk ble sagt?
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        className="p-4 grid gap-4 md:grid-cols-2"
                    >
                        <div className="space-y-3">
                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mr-6">
                                <p className="text-xs font-medium text-slate-500">
                                    {round.speaker} sier:
                                </p>
                                <p className="text-slate-800">«{round.claim}»</p>
                            </div>
                            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 ml-6">
                                <p className="text-xs font-medium text-indigo-600 flex items-center gap-1">
                                    <MessageCircle className="w-3.5 h-3.5" />
                                    {round.replier} svarer:
                                </p>
                                <p className="font-medium text-slate-800">«{round.reply}»</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            {TARGETS.map((t) => {
                                const Icon = t.icon;
                                const isHit = guess !== null && t.id === round.hits;
                                const isMiss = guess === t.id && !isHit;
                                return (
                                    <motion.button
                                        key={t.id}
                                        type="button"
                                        onClick={() => shoot(t.id)}
                                        disabled={guess !== null}
                                        whileHover={guess ? undefined : { y: -2 }}
                                        whileTap={guess ? undefined : { scale: 0.96 }}
                                        animate={
                                            isHit
                                                ? { scale: [1, 1, 1.06, 1] }
                                                : isMiss
                                                  ? { x: [0, -5, 5, -3, 0] }
                                                  : { x: 0, scale: 1 }
                                        }
                                        transition={{ duration: 0.6 }}
                                        className={`relative rounded-xl border p-3 text-center ${
                                            isHit
                                                ? 'bg-emerald-50 border-emerald-300'
                                                : isMiss
                                                  ? 'bg-rose-50 border-rose-200'
                                                  : guess
                                                    ? 'bg-white border-slate-200 opacity-60'
                                                    : 'bg-white border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md'
                                        }`}
                                    >
                                        <Icon className="w-6 h-6 mx-auto text-indigo-500" />
                                        <span className="mt-1 block text-sm font-semibold text-slate-800">
                                            {t.label}
                                        </span>
                                        <span className="block text-xs text-slate-500 leading-snug">
                                            {t.hint}
                                        </span>
                                        {isHit && (
                                            <motion.span
                                                initial={{ x: -260, y: 30, opacity: 0 }}
                                                animate={{ x: 0, y: 0, opacity: 1 }}
                                                transition={{ duration: 0.35, ease: 'easeIn' }}
                                                className="absolute top-2 right-2"
                                            >
                                                <Navigation className="w-5 h-5 rotate-45 text-emerald-600 fill-emerald-200" />
                                            </motion.span>
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {!done && (
                <div className="mx-4 mb-3 md:min-h-16" aria-live="polite">
                    <motion.div
                        key={`${index}-${guess ?? 'venter'}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`px-4 py-2.5 rounded-lg border text-sm ${
                            guess === null
                                ? 'bg-blue-50 border-blue-200 text-blue-700'
                                : correct
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                  : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                    >
                        {guess === null ? (
                            <>
                                Runde {index + 1} av {rounds.length}: Hvor havner svaret til{' '}
                                {round.replier}?
                            </>
                        ) : (
                            <>
                                <span className="font-semibold">
                                    {correct ? 'Riktig! ' : `Ikke helt. Pilen traff ${hitLabel}. `}
                                </span>
                                {round.explain}
                            </>
                        )}
                    </motion.div>
                </div>
            )}

            <div className="px-4 pb-4 flex items-center justify-between">
                {done ? (
                    <span />
                ) : (
                    <button
                        type="button"
                        onClick={next}
                        disabled={guess === null}
                        className={`rounded-full px-6 py-2 text-sm font-medium text-white flex items-center gap-1.5 ${
                            guess === null
                                ? 'bg-indigo-300 cursor-not-allowed'
                                : 'bg-indigo-600 hover:bg-indigo-700'
                        }`}
                    >
                        {index + 1 === rounds.length ? 'Se resultatet' : 'Neste runde'}
                        <ArrowRight className="w-4 h-4" />
                    </button>
                )}
                <button
                    type="button"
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
