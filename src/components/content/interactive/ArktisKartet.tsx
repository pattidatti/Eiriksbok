import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Snowflake, RotateCcw, CheckCircle2, XCircle, Sparkles, ChevronRight } from 'lucide-react';

// Et steg på tidslinja: hvor mye is det er igjen, og hva som har dukket opp på kartet
interface IceStep {
    label: string;
    // Radius på isflaten i kartet (illustrasjon, ikke målestokk)
    iceRadius: number;
    text: string;
}

interface Hotspot {
    id: string;
    // Plassering i SVG-en (viewBox 0 0 400 300)
    x: number;
    y: number;
    name: string;
    question: string;
    options: string[];
    correct: number;
    explanation: string;
}

interface ArktisKartetProps {
    title?: string;
    steps: IceStep[];
    hotspots: Hotspot[];
    conclusion: string;
}

type Phase = 'time' | 'rules' | 'complete';

const POLE = { x: 200, y: 70 };

export function ArktisKartet({
    title = 'Arktis-kartet',
    steps,
    hotspots,
    conclusion,
}: ArktisKartetProps) {
    const [phase, setPhase] = useState<Phase>('time');
    const [stepIndex, setStepIndex] = useState(0);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [answers, setAnswers] = useState<Record<string, number>>({});

    const lastStep = steps.length - 1;
    const step = steps[stepIndex];
    const showRoute = stepIndex >= 1;
    const showHotspots = phase !== 'time';
    const active = hotspots.find((h) => h.id === activeId) ?? null;
    const answeredCount = Object.keys(answers).length;
    const correctCount = hotspots.filter((h) => answers[h.id] === h.correct).length;

    const handleNext = () => {
        if (stepIndex < lastStep) {
            setStepIndex(stepIndex + 1);
        } else {
            setPhase('rules');
        }
    };

    const handleAnswer = (h: Hotspot, choice: number) => {
        if (answers[h.id] !== undefined) return;
        const next = { ...answers, [h.id]: choice };
        setAnswers(next);
        if (Object.keys(next).length === hotspots.length) {
            setTimeout(() => setPhase('complete'), 900);
        }
    };

    const handleReset = () => {
        setPhase('time');
        setStepIndex(0);
        setActiveId(null);
        setAnswers({});
    };

    const subtitle =
        phase === 'time'
            ? 'Skru tiden fram og se hva som skjer når isen smelter.'
            : 'Klikk på hvert punkt på kartet og svar: hvem bestemmer her?';

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden not-prose">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
                <Snowflake className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-800">{title}</h3>
                    <p className="text-sm text-slate-500">{subtitle}</p>
                </div>
            </div>

            <div className="p-5 grid gap-5 md:grid-cols-[1.25fr_1fr]">
                {/* Kartet */}
                <div className="relative self-start bg-sky-50 border border-sky-100 rounded-xl overflow-hidden">
                    <svg viewBox="0 0 400 300" className="w-full h-auto block" role="img" aria-label="Skisse av Arktis med Norge, Svalbard og Russland">
                        {/* Havet */}
                        <rect x="0" y="0" width="400" height="300" fill="#e0f2fe" />

                        {/* Isen rundt Nordpolen */}
                        <motion.circle
                            cx={POLE.x}
                            cy={POLE.y}
                            fill="#ffffff"
                            stroke="#bae6fd"
                            strokeWidth={2}
                            initial={false}
                            animate={{ r: step.iceRadius }}
                            transition={{ type: 'spring', stiffness: 60, damping: 14 }}
                        />
                        <text x={POLE.x} y={POLE.y + 4} textAnchor="middle" fontSize="10" fill="#64748b">
                            Nordpolen
                        </text>

                        {/* Grønland */}
                        <path d="M10 10 L95 0 L110 60 L70 120 L20 110 Z" fill="#cbd5e1" />
                        <text x="50" y="65" fontSize="10" fill="#475569">Grønland</text>

                        {/* Svalbard */}
                        <path d="M140 130 L165 122 L175 140 L160 156 L138 150 Z" fill="#cbd5e1" />
                        <text x="122" y="172" fontSize="10" fill="#475569">Svalbard</text>

                        {/* Norge */}
                        <path d="M60 300 L80 250 L120 225 L170 215 L195 230 L180 260 L130 300 Z" fill="#cbd5e1" />
                        <text x="105" y="275" fontSize="11" fill="#334155" fontWeight="600">Norge</text>

                        {/* Russland */}
                        <path d="M195 230 L230 205 L290 190 L360 175 L400 170 L400 300 L180 300 L180 260 Z" fill="#cbd5e1" />
                        <text x="310" y="250" fontSize="11" fill="#334155" fontWeight="600">Russland</text>

                        {/* Delelinja i Barentshavet */}
                        <line x1="196" y1="228" x2="225" y2="110" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="4 3" />

                        {/* Nordøstpassasjen */}
                        <AnimatePresence>
                            {showRoute && (
                                <motion.path
                                    d="M200 205 Q280 160 400 150"
                                    fill="none"
                                    stroke="#f59e0b"
                                    strokeWidth="3"
                                    strokeDasharray="8 5"
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    animate={{ pathLength: 1, opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 1.2 }}
                                />
                            )}
                        </AnimatePresence>

                        {/* Punkter */}
                        {showHotspots &&
                            hotspots.map((h, i) => {
                                const answered = answers[h.id] !== undefined;
                                const right = answers[h.id] === h.correct;
                                const fill = !answered ? '#6366f1' : right ? '#10b981' : '#f43f5e';
                                return (
                                    <motion.g
                                        key={h.id}
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: i * 0.12, type: 'spring' }}
                                        style={{ originX: `${h.x}px`, originY: `${h.y}px` }}
                                        onClick={() => setActiveId(h.id)}
                                        className="cursor-pointer"
                                    >
                                        {activeId === h.id && (
                                            <circle cx={h.x} cy={h.y} r="15" fill="none" stroke={fill} strokeWidth="2" />
                                        )}
                                        <circle cx={h.x} cy={h.y} r="10" fill={fill} stroke="#fff" strokeWidth="2" />
                                        <text x={h.x} y={h.y + 4} textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">
                                            {i + 1}
                                        </text>
                                    </motion.g>
                                );
                            })}
                    </svg>
                    <p className="absolute bottom-1 right-2 text-[10px] text-slate-500">Skisse, ikke målestokk</p>
                </div>

                {/* Panelet ved siden av */}
                <div className="flex flex-col gap-3">
                    {phase === 'time' && (
                        <>
                            <div className="flex gap-1.5">
                                {steps.map((s, i) => (
                                    <button
                                        key={s.label}
                                        onClick={() => setStepIndex(i)}
                                        className={`flex-1 rounded-full px-2 py-1.5 text-xs font-medium border ${
                                            i === stepIndex
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                        }`}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>
                            <AnimatePresence mode="wait">
                                <motion.p
                                    key={stepIndex}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="text-sm text-slate-700 leading-relaxed bg-blue-50 border border-blue-200 rounded-lg px-4 py-3"
                                >
                                    {step.text}
                                </motion.p>
                            </AnimatePresence>
                            <button
                                onClick={handleNext}
                                className="self-start bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-5 py-2 text-sm font-medium flex items-center gap-1.5"
                            >
                                {stepIndex < lastStep ? 'Skru tiden fram' : 'Hvem bestemmer her?'}
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </>
                    )}

                    {phase === 'rules' && (
                        <AnimatePresence mode="wait">
                            {active ? (
                                <motion.div
                                    key={active.id}
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="flex flex-col gap-2"
                                >
                                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{active.name}</p>
                                    <p className="text-sm font-medium text-slate-800">{active.question}</p>
                                    {active.options.map((opt, i) => {
                                        const chosen = answers[active.id];
                                        const done = chosen !== undefined;
                                        let cls = 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100';
                                        if (done && i === active.correct) cls = 'bg-emerald-50 border-emerald-200 text-emerald-700';
                                        else if (done && i === chosen) cls = 'bg-rose-50 border-rose-200 text-rose-700';
                                        else if (done) cls = 'bg-slate-50 border-slate-100 text-slate-400';
                                        return (
                                            <motion.button
                                                key={opt}
                                                whileTap={{ scale: 0.97 }}
                                                onClick={() => handleAnswer(active, i)}
                                                disabled={done}
                                                className={`text-left text-sm rounded-lg border px-3 py-2 ${cls}`}
                                            >
                                                {opt}
                                            </motion.button>
                                        );
                                    })}
                                    {answers[active.id] !== undefined && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="flex gap-2 text-sm text-slate-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2"
                                        >
                                            {answers[active.id] === active.correct ? (
                                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                            ) : (
                                                <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                                            )}
                                            <span>{active.explanation}</span>
                                        </motion.div>
                                    )}
                                </motion.div>
                            ) : (
                                <motion.p
                                    key="hint"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-sm text-slate-600 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3"
                                >
                                    Isen trekker seg tilbake, og flere vil inn i nord. Klikk på et av de nummererte punktene på kartet.
                                </motion.p>
                            )}
                        </AnimatePresence>
                    )}

                    {phase === 'complete' && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: 'spring', stiffness: 160, damping: 14 }}
                            className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-4"
                        >
                            <div className="flex items-center gap-2 font-semibold mb-1">
                                <motion.span
                                    animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.3, 1] }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <Sparkles className="w-5 h-5 text-emerald-600" />
                                </motion.span>
                                {correctCount} av {hotspots.length} riktige
                            </div>
                            <p className="text-sm leading-relaxed">{conclusion}</p>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Feedback-sone og kontroller */}
            <div className="px-5 pb-4 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                    {phase === 'time'
                        ? `Steg ${stepIndex + 1} av ${steps.length}`
                        : `${answeredCount} av ${hotspots.length} punkter besvart`}
                </p>
                <button
                    onClick={handleReset}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full px-4 py-2 text-sm flex items-center gap-1.5"
                >
                    <RotateCcw className="w-4 h-4" />
                    Tilbakestill
                </button>
            </div>
        </div>
    );
}
