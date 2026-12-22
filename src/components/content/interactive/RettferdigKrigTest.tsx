import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Scale,
    ShieldCheck,
    Target,
    Landmark,
    Handshake,
    TrendingUp,
    HeartCrack,
    Check,
    X,
    RotateCcw,
    ArrowRight,
    Sparkles,
    MapPin,
} from 'lucide-react';

type CritId = 'grunn' | 'hensikt' | 'myndighet' | 'utvei' | 'lykkes' | 'forhold';
type Phase = 'choosing' | 'checked' | 'done';

interface Criterion {
    id: CritId;
    label: string;
    question: string;
    icon: typeof Scale;
}

interface WarCase {
    land: string;
    title: string;
    facts: string[];
    answers: Record<CritId, boolean>;
    explain: Record<CritId, string>;
    summary: string;
}

interface RettferdigKrigTestProps {
    title?: string;
    cases?: WarCase[];
}

const CRITERIA: Criterion[] = [
    { id: 'grunn', label: 'Rettferdig grunn', question: 'Finnes det en god grunn, som å verne uskyldige?', icon: ShieldCheck },
    { id: 'hensikt', label: 'Rett hensikt', question: 'Er den gode grunnen den egentlige grunnen?', icon: Target },
    { id: 'myndighet', label: 'Rett myndighet', question: 'Bestemmer lovlige ledere, på riktig måte?', icon: Landmark },
    { id: 'utvei', label: 'Siste utvei', question: 'Er fredelige løsninger prøvd først?', icon: Handshake },
    { id: 'lykkes', label: 'Håp om å lykkes', question: 'Er det rimelig sjanse for å nå målet?', icon: TrendingUp },
    { id: 'forhold', label: 'Forholdsmessighet', question: 'Blir det gode større enn skaden krigen gjør?', icon: HeartCrack },
];

const DEFAULT_CASES: WarCase[] = [
    {
        land: 'Varnia',
        title: 'Varnia blir angrepet',
        facts: [
            'Nabolandet Kordia sender stridsvogner over grensen og bomber byene i Varnia.',
            'Varnia ba om samtaler i flere uker, men Kordia svarte ikke.',
            'Regjeringen og nasjonalforsamlingen i Varnia vedtar sammen å forsvare landet.',
            'Målet er bare å få Kordias soldater ut. Varnia har sterke venner som hjelper.',
        ],
        answers: { grunn: true, hensikt: true, myndighet: true, utvei: true, lykkes: true, forhold: true },
        explain: {
            grunn: 'Å forsvare seg mot et angrep er det tydeligste eksempelet på en rettferdig grunn.',
            hensikt: 'Varnia vil bare få fienden ut, ikke ta land fra Kordia.',
            myndighet: 'Lovlige ledere bestemmer, og de gjør det åpent og på riktig måte.',
            utvei: 'Varnia prøvde samtaler først, men Kordia ville ikke snakke.',
            lykkes: 'Med hjelp fra vennene sine har Varnia god sjanse til å klare det.',
            forhold: 'Å stanse bombingen av egne byer veier tyngre enn skaden forsvaret gjør.',
        },
        summary: 'Alle seks kriteriene er oppfylt. Etter tradisjonen er dette en rettferdig krig. Men soldatene må fortsatt følge reglene for hvordan krig føres.',
    },
    {
        land: 'Brakia',
        title: 'Brakia vil ha oljen',
        facts: [
            'Presidenten i Brakia vil angripe nabolandet Seland, som har store oljefelt.',
            'Han sier det er for å beskytte en minoritet i Seland, men ingen har sett at de blir truet.',
            'Brakia har ikke prøvd å snakke med Seland i det hele tatt.',
            'Presidenten bestemmer alene og spør ikke nasjonalforsamlingen. Hæren til Brakia er mye sterkere.',
        ],
        answers: { grunn: false, hensikt: false, myndighet: false, utvei: false, lykkes: true, forhold: false },
        explain: {
            grunn: 'Ingen er i fare. Det finnes ingen god grunn, bare en unnskyldning.',
            hensikt: 'Den egentlige grunnen er oljen. Det er nettopp en skjult hensikt tradisjonen advarer mot.',
            myndighet: 'Presidenten hopper over nasjonalforsamlingen. Da er det ikke riktig fremgangsmåte.',
            utvei: 'Brakia har ikke prøvd fredelige løsninger i det hele tatt.',
            lykkes: 'Ja, Brakia vil trolig vinne. Men å kunne vinne gjør ikke krigen rett.',
            forhold: 'Mange vil dø for at Brakia skal få olje. Skaden er mye større enn noe godt.',
        },
        summary: 'Fem av seks kriterier svikter. At Brakia trolig vinner, hjelper ikke. Dette er en urettferdig krig, og etter FN-pakten er det forbudt å angripe andre land på denne måten.',
    },
    {
        land: 'Tora',
        title: 'Lille Tora vil hjelpe',
        facts: [
            'I nabolandet dreper en stor opprørshær sivile i landsbyene.',
            'Det lille landet Tora har forhandlet i månedsvis uten å lykkes.',
            'Nasjonalforsamlingen i Tora stemmer for å sende soldater for å verne de sivile.',
            'Men Tora har bare 2000 soldater. Opprørshæren er ti ganger så stor, og Tora har ingen venner som hjelper.',
        ],
        answers: { grunn: true, hensikt: true, myndighet: true, utvei: true, lykkes: false, forhold: false },
        explain: {
            grunn: 'Å verne uskyldige sivile er en rettferdig grunn.',
            hensikt: 'Tora vil faktisk hjelpe de sivile og har ingen skjult plan.',
            myndighet: 'Nasjonalforsamlingen har stemt, så beslutningen er tatt på riktig måte.',
            utvei: 'Tora har forhandlet lenge først.',
            lykkes: 'Med så få soldater og ingen hjelp er det lite håp om å stanse drapene.',
            forhold: 'En krig Tora trolig taper, kan føre til enda flere døde, både soldater og sivile.',
        },
        summary: 'Grunnen er god og hensikten ren, men det holder ikke. Uten håp om å lykkes kan krigen gjøre vondt verre. Én svikt er nok.',
    },
];

export function RettferdigKrigTest({
    title = 'Prøv kriteriene: Er krigen rettferdig?',
    cases = DEFAULT_CASES,
}: RettferdigKrigTestProps) {
    const [caseIndex, setCaseIndex] = useState(0);
    const [answers, setAnswers] = useState<Partial<Record<CritId, boolean>>>({});
    const [phase, setPhase] = useState<Phase>('choosing');
    const [score, setScore] = useState(0);

    const current = cases[caseIndex];
    const answeredCount = CRITERIA.filter((c) => answers[c.id] !== undefined).length;
    const allAnswered = answeredCount === CRITERIA.length;
    const isJust = CRITERIA.every((c) => current.answers[c.id]);
    const correctHere = CRITERIA.filter((c) => answers[c.id] === current.answers[c.id]).length;
    const totalCriteria = cases.length * CRITERIA.length;

    const choose = (id: CritId, value: boolean) => {
        if (phase !== 'choosing') return;
        setAnswers((prev) => ({ ...prev, [id]: value }));
    };

    const check = () => {
        if (!allAnswered) return;
        setScore((s) => s + correctHere);
        setPhase('checked');
    };

    const next = () => {
        if (caseIndex + 1 >= cases.length) {
            setPhase('done');
            return;
        }
        setCaseIndex((i) => i + 1);
        setAnswers({});
        setPhase('choosing');
    };

    const reset = () => {
        setCaseIndex(0);
        setAnswers({});
        setPhase('choosing');
        setScore(0);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden my-8">
            {/* Header */}
            <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3">
                <Scale className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">
                        Les saken. Trykk «Ja» eller «Nei» på hvert av de seks kriteriene, og vurder.
                    </p>
                </div>
                <div className="flex gap-1.5 shrink-0" aria-label="Fremdrift">
                    {cases.map((c, i) => (
                        <motion.span
                            key={c.land}
                            animate={{ scale: i === caseIndex && phase !== 'done' ? 1.25 : 1 }}
                            className={`w-2.5 h-2.5 rounded-full ${
                                phase === 'done' || i < caseIndex
                                    ? 'bg-emerald-400'
                                    : i === caseIndex
                                      ? 'bg-indigo-500'
                                      : 'bg-slate-200'
                            }`}
                        />
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {phase === 'done' ? (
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
                            {score} av {totalCriteria} kriterier vurdert likt som tradisjonen
                        </p>
                        <div className="mt-4 grid gap-2 sm:grid-cols-3 text-left">
                            {cases.map((c) => {
                                const just = CRITERIA.every((k) => c.answers[k.id]);
                                return (
                                    <div
                                        key={c.land}
                                        className={`rounded-xl border px-3 py-2 text-sm ${
                                            just
                                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                                : 'bg-rose-50 border-rose-200 text-rose-700'
                                        }`}
                                    >
                                        <span className="font-semibold">{c.land}:</span>{' '}
                                        {just ? 'rettferdig' : 'ikke rettferdig'}
                                    </div>
                                );
                            })}
                        </div>
                        <p className="mt-4 text-sm text-slate-600 max-w-xl mx-auto">
                            Lærdommen: Det holder ikke at én ting er bra. Alle seks kriteriene må være
                            oppfylt. Svikter ett av dem, er krigen ikke rettferdig, selv om grunnen er god.
                        </p>
                    </motion.div>
                ) : (
                    <motion.div
                        key={current.land}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        className="p-4 grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
                    >
                        {/* Saken */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 uppercase tracking-wide">
                                <MapPin className="w-3.5 h-3.5" />
                                Sak {caseIndex + 1} av {cases.length} (oppdiktet land)
                            </div>
                            <h4 className="mt-1 font-semibold text-slate-800">{current.title}</h4>
                            <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                                {current.facts.map((f) => (
                                    <li key={f} className="flex gap-2">
                                        <span className="text-indigo-400">•</span>
                                        <span>{f}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Kriteriene */}
                        <div className="grid gap-2 sm:grid-cols-2">
                            {CRITERIA.map((c) => {
                                const Icon = c.icon;
                                const val = answers[c.id];
                                const checked = phase === 'checked';
                                const right = checked && val === current.answers[c.id];
                                const wrong = checked && val !== current.answers[c.id];
                                return (
                                    <motion.div
                                        key={c.id}
                                        layout
                                        animate={wrong ? { x: [0, -4, 4, -2, 0] } : { x: 0 }}
                                        className={`rounded-xl border p-2.5 ${
                                            right
                                                ? 'bg-emerald-50 border-emerald-200'
                                                : wrong
                                                  ? 'bg-rose-50 border-rose-200'
                                                  : 'bg-white border-slate-200'
                                        }`}
                                    >
                                        <div className="flex items-start gap-2">
                                            <Icon className="w-4 h-4 mt-0.5 text-indigo-500 shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-slate-800 leading-tight">
                                                    {c.label}
                                                </p>
                                                <p className="text-xs text-slate-500 leading-snug">
                                                    {checked ? current.explain[c.id] : c.question}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-2 flex gap-1.5">
                                            {[true, false].map((v) => {
                                                const selected = val === v;
                                                const isFacit = checked && current.answers[c.id] === v;
                                                return (
                                                    <motion.button
                                                        key={String(v)}
                                                        whileTap={{ scale: 0.92 }}
                                                        onClick={() => choose(c.id, v)}
                                                        disabled={checked}
                                                        className={`flex-1 flex items-center justify-center gap-1 rounded-full px-2 py-1 text-xs font-medium border ${
                                                            selected
                                                                ? v
                                                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                                                    : 'bg-slate-700 border-slate-700 text-white'
                                                                : isFacit
                                                                  ? 'bg-white border-emerald-400 text-emerald-700'
                                                                  : 'bg-slate-100 border-slate-100 text-slate-600 hover:bg-slate-200'
                                                        }`}
                                                    >
                                                        {v ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                                        {v ? 'Ja' : 'Nei'}
                                                    </motion.button>
                                                );
                                            })}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Feedback-sone (alltid synlig) */}
            {phase !== 'done' && (
                <div className="mx-4 mb-3">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={phase + caseIndex}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className={`px-4 py-2.5 rounded-lg border text-sm ${
                                phase === 'checked'
                                    ? isJust
                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                        : 'bg-rose-50 border-rose-200 text-rose-700'
                                    : 'bg-blue-50 border-blue-200 text-blue-700'
                            }`}
                        >
                            {phase === 'checked' ? (
                                <>
                                    <span className="font-semibold">
                                        {isJust ? 'Rettferdig krig. ' : 'Ikke rettferdig. '}
                                    </span>
                                    {current.summary} (Du vurderte {correctHere} av 6 likt som tradisjonen.)
                                </>
                            ) : (
                                <>Du har vurdert {answeredCount} av 6 kriterier.</>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            )}

            {/* Kontrollrad */}
            <div className="px-4 pb-4 flex items-center justify-between">
                {phase === 'choosing' && (
                    <button
                        onClick={check}
                        disabled={!allAnswered}
                        className={`rounded-full px-6 py-2 text-sm font-medium text-white ${
                            allAnswered ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-indigo-300 cursor-not-allowed'
                        }`}
                    >
                        Vurder krigen
                    </button>
                )}
                {phase === 'checked' && (
                    <button
                        onClick={next}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-6 py-2 text-sm font-medium flex items-center gap-1.5"
                    >
                        {caseIndex + 1 >= cases.length ? 'Se resultatet' : 'Neste sak'}
                        <ArrowRight className="w-4 h-4" />
                    </button>
                )}
                {phase === 'done' && <span />}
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
